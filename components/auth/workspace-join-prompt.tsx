'use client'

import { Button } from '@/components/ui/button'
import { Building2, User } from 'lucide-react'

interface WorkspaceJoinPromptProps {
  workspaceName: string
  onChoice: (joinWorkspace: boolean) => void
}

export function WorkspaceJoinPrompt({ workspaceName, onChoice }: WorkspaceJoinPromptProps) {
  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Building2 className="w-6 h-6 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold">Join {workspaceName}?</h3>
        <p className="text-sm text-gray-600 mt-1">
          We found a workspace matching your email domain.
        </p>
      </div>

      <div className="space-y-2">
        <Button
          onClick={() => onChoice(true)}
          className="w-full"
        >
          <Building2 className="w-4 h-4 mr-2" />
          Join {workspaceName}
        </Button>

        <Button
          variant="outline"
          onClick={() => onChoice(false)}
          className="w-full"
        >
          <User className="w-4 h-4 mr-2" />
          Create personal workspace
        </Button>
      </div>
    </div>
  )
}
