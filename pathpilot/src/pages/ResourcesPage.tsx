import { useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  IconButton,
  Link,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import LibraryIcon from '@mui/icons-material/LibraryBooksOutlined'
import type { ResourceKind } from '@/types/database'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { QueryBoundary } from '@/components/ui/QueryState'
import { usePaths } from '@/features/paths/api'
import { useDeleteResource, useResources, useToggleResource } from '@/features/resources/api'
import { KIND_LABEL } from '@/features/resources/constants'
import { ResourceDialog } from '@/features/resources/ResourceDialog'

export default function ResourcesPage() {
  const resources = useResources()
  const paths = usePaths()
  const toggle = useToggleResource()
  const del = useDeleteResource()
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<ResourceKind | 'all'>('all')
  const titles = useMemo(
    () => new Map((paths.data ?? []).map((p) => [p.id, p.title])),
    [paths.data],
  )
  const rows = (resources.data ?? []).filter((r) => kind === 'all' || r.kind === kind)

  return (
    <>
      <PageHeader
        title="منابع یادگیری"
        subtitle="لینک‌های مقاله، ویدیو، کتاب و دوره‌ها در یک جا"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
            منبع جدید
          </Button>
        }
      />
      <Tabs
        value={kind}
        onChange={(_, v: ResourceKind | 'all') => setKind(v)}
        variant="scrollable"
        scrollButtons={false}
        sx={{ mb: 3 }}
        aria-label="نوع منبع"
      >
        <Tab value="all" label="همه" />
        {(Object.keys(KIND_LABEL) as ResourceKind[]).map((k) => (
          <Tab key={k} value={k} label={KIND_LABEL[k]} />
        ))}
      </Tabs>
      <QueryBoundary queries={[resources, paths]}>
        {rows.length === 0 ? (
          <EmptyState
            icon={<LibraryIcon />}
            title="منبعی پیدا نشد"
            description="اولین منبع را اضافه کن تا بعداً راحت پیدایش کنی."
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
                افزودن منبع
              </Button>
            }
          />
        ) : (
          <Stack spacing={1.5}>
            {rows.map((r) => (
              <Card key={r.id} sx={{ p: 1.5 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Checkbox
                    checked={r.done}
                    onChange={(_, done) => toggle.mutate({ id: r.id, done })}
                    slotProps={{ input: { 'aria-label': `مطالعه شد: ${r.title}` } }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Link
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="hover"
                      sx={{ fontWeight: 600, textDecoration: r.done ? 'line-through' : undefined }}
                    >
                      {r.title}
                    </Link>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      component="div"
                      noWrap
                      dir="ltr"
                      sx={{ textAlign: 'start' }}
                    >
                      {r.url}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                      <Chip size="small" label={KIND_LABEL[r.kind]} />
                      {r.path_id && titles.get(r.path_id) && (
                        <Chip size="small" variant="outlined" label={titles.get(r.path_id)} />
                      )}
                    </Stack>
                  </Box>
                  <IconButton aria-label={`حذف ${r.title}`} onClick={() => del.mutate(r.id)}>
                    <DeleteIcon />
                  </IconButton>
                </Stack>
              </Card>
            ))}
          </Stack>
        )}
      </QueryBoundary>
      <ResourceDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}
