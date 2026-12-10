import { useMemo, useState } from 'react'
import { Box, Button, InputAdornment, Tab, Tabs, TextField } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import RouteIcon from '@mui/icons-material/AltRouteOutlined'
import type { LearningPath } from '@/types/database'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { LoadingBlock, QueryBoundary } from '@/components/ui/QueryState'
import { useDeletePath, usePaths } from '@/features/paths/api'
import { useMilestones } from '@/features/milestones/api'
import { PathDialog } from '@/features/paths/PathDialog'
import { PathCard } from '@/features/paths/PathCard'
import { pathProgress } from '@/lib/stats'

type Filter = 'all' | 'active' | 'done' | 'starred'

export default function PathsPage() {
  const paths = usePaths()
  const milestones = useMilestones()
  const del = useDeletePath()
  const [open, setOpen] = useState(false)
  const [toDelete, setToDelete] = useState<LearningPath | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')

  const milestoneRows = milestones.data
  const pathRows = paths.data
  const rows = useMemo(() => {
    const by = new Map<string, NonNullable<typeof milestoneRows>>()
    for (const m of milestoneRows ?? []) by.set(m.path_id, [...(by.get(m.path_id) ?? []), m])
    return (pathRows ?? [])
      .map((p) => ({ path: p, progress: pathProgress(by.get(p.id) ?? []) }))
      .filter(({ path, progress }) => {
        if (q && !`${path.title} ${path.description ?? ''}`.toLowerCase().includes(q.toLowerCase()))
          return false
        if (filter === 'starred') return path.starred
        if (filter === 'done') return progress.total > 0 && progress.percent === 100
        if (filter === 'active') return !(progress.total > 0 && progress.percent === 100)
        return true
      })
  }, [pathRows, milestoneRows, filter, q])

  return (
    <>
      <PageHeader
        title="مسیرهای یادگیری"
        subtitle="هر مسیر شامل milestoneها، منابع و جلسه‌های مطالعه‌ی خودش است"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
            مسیر جدید
          </Button>
        }
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 3,
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Tabs
          value={filter}
          onChange={(_, v: Filter) => setFilter(v)}
          variant="scrollable"
          scrollButtons={false}
          aria-label="فیلتر مسیرها"
        >
          <Tab value="all" label="همه" />
          <Tab value="active" label="در جریان" />
          <Tab value="done" label="تمام‌شده" />
          <Tab value="starred" label="ستاره‌دار" />
        </Tabs>
        <TextField
          size="small"
          placeholder="جستجو…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
            htmlInput: { 'aria-label': 'جستجوی مسیر' },
          }}
        />
      </Box>
      <QueryBoundary
        queries={[paths, milestones]}
        skeleton={<LoadingBlock rows={3} height={170} />}
      >
        {rows.length === 0 ? (
          <EmptyState
            icon={<RouteIcon />}
            title={paths.data?.length ? 'نتیجه‌ای پیدا نشد' : 'هنوز مسیری نساخته‌اید'}
            description={
              paths.data?.length
                ? 'فیلتر یا عبارت جستجو را تغییر دهید.'
                : 'اولین مسیر یادگیری‌ات را بساز و آن را به milestoneهای کوچک تقسیم کن.'
            }
            action={
              !paths.data?.length ? (
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
                  ساخت اولین مسیر
                </Button>
              ) : undefined
            }
          />
        ) : (
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            }}
          >
            {rows.map(({ path, progress }) => (
              <PathCard key={path.id} path={path} progress={progress} onDelete={setToDelete} />
            ))}
          </Box>
        )}
      </QueryBoundary>
      <PathDialog open={open} onClose={() => setOpen(false)} />
      <ConfirmDialog
        open={!!toDelete}
        title="حذف مسیر؟"
        message={`مسیر «${toDelete?.title ?? ''}» همراه با milestoneهایش حذف می‌شود. این کار برگشت‌پذیر نیست.`}
        loading={del.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          toDelete && del.mutate(toDelete.id, { onSettled: () => setToDelete(null) })
        }
      />
    </>
  )
}
