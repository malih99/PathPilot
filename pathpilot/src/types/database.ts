export type MilestoneStatus = 'todo' | 'in_progress' | 'done'
export type ResourceKind = 'article' | 'video' | 'book' | 'course' | 'other'

type Rel = {
  foreignKeyName: string
  columns: string[]
  isOneToOne?: boolean
  referencedRelation: string
  referencedColumns: string[]
}

type Table<Row, Insert, Rels extends Rel[] = []> = {
  Row: Row
  Insert: Insert
  Update: Partial<Insert>
  Relationships: Rels
}

export interface Database {
  public: {
    Tables: {
      learning_paths: Table<
        {
          id: string
          user_id: string
          title: string
          description: string | null
          starred: boolean
          target_date: string | null
          created_at: string
        },
        {
          id?: string
          user_id?: string
          title: string
          description?: string | null
          starred?: boolean
          target_date?: string | null
          created_at?: string
        }
      >
      milestones: Table<
        {
          id: string
          path_id: string
          user_id: string
          title: string
          status: MilestoneStatus
          due_date: string | null
          completed_at: string | null
          created_at: string
        },
        {
          id?: string
          path_id: string
          user_id?: string
          title: string
          status?: MilestoneStatus
          due_date?: string | null
        },
        [
          {
            foreignKeyName: 'milestones_path_id_fkey'
            columns: ['path_id']
            referencedRelation: 'learning_paths'
            referencedColumns: ['id']
          },
        ]
      >
      study_sessions: Table<
        {
          id: string
          user_id: string
          path_id: string | null
          minutes: number
          started_at: string
          note: string | null
          created_at: string
        },
        {
          id?: string
          user_id?: string
          path_id?: string | null
          minutes: number
          started_at?: string
          note?: string | null
        }
      >
      resources: Table<
        {
          id: string
          user_id: string
          path_id: string | null
          title: string
          url: string
          kind: ResourceKind
          done: boolean
          created_at: string
        },
        {
          id?: string
          user_id?: string
          path_id?: string | null
          title: string
          url: string
          kind?: ResourceKind
          done?: boolean
        }
      >
      profiles: Table<
        { id: string; display_name: string | null; daily_goal_minutes: number; created_at: string },
        { id: string; display_name?: string | null; daily_goal_minutes?: number }
      >
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

type Tables = Database['public']['Tables']
export type LearningPath = Tables['learning_paths']['Row']
export type Milestone = Tables['milestones']['Row']
export type StudySession = Tables['study_sessions']['Row']
export type Resource = Tables['resources']['Row']
export type Profile = Tables['profiles']['Row']
