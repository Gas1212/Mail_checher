import { toolMetadata } from '@/lib/toolSeo'
import { getGuidesForTool } from '@/lib/blogLinks'
import { ToolGuidesProvider } from '@/components/blog/ToolGuides'

export const metadata = toolMetadata('object-remover')

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolGuidesProvider guides={getGuidesForTool('object-remover')}>{children}</ToolGuidesProvider>
}
