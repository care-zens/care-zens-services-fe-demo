export const workflowPath = (slug: string) => `/${slug}`
/** The page where a workflow is opened. With a role (or `all` or `watch`) it opens at once. */
export const launchPath = (slug: string, as?: string) => `/${slug}/launch${as ? `#${as}` : ''}`
