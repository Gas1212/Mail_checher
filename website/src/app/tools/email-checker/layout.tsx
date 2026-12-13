import { toolMetadata } from '@/lib/toolSeo'
import { getGuidesForTool } from '@/lib/blogLinks'
import { ToolGuidesProvider } from '@/components/blog/ToolGuides'

export const metadata = toolMetadata('email-checker')

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolGuidesProvider guides={getGuidesForTool('email-checker')}>{children}</ToolGuidesProvider>
}
