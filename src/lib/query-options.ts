import { queryOptions } from '@tanstack/react-query'
import { getApplications } from '@/server/functions/applications'
import { getUserResume } from '@/server/functions/resume'

export const applicationsQueryOptions = () =>
  queryOptions({
    queryKey: ['applications'],
    queryFn: () => getApplications(),
  })

export const resumeQueryOptions = () =>
  queryOptions({
    queryKey: ['user-resume'],
    queryFn: () => getUserResume(),
  })
