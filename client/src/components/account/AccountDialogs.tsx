import type { useCloudWorkspace } from '../../state/useCloudWorkspace'
import type { GuestDraft } from '../../utils/guestStorage'
import { AuthDialog } from './AuthDialog'
import { DesignsDialog } from './DesignsDialog'
import { SaveDesignDialog } from './SaveDesignDialog'

interface AccountDialogsProps {
  cloud: ReturnType<typeof useCloudWorkspace>
  draft: GuestDraft
}

export function AccountDialogs({ cloud, draft }: AccountDialogsProps) {
  const { dialog, account, workspace } = cloud
  if (!dialog) return null

  if (dialog.kind === 'auth') {
    return (
      <AuthDialog
        intent={dialog.intent}
        onLogin={account.login}
        onRegister={account.register}
        onAuthenticated={cloud.handleAuthenticated}
        onClose={() => cloud.setDialog(null)}
      />
    )
  }

  if (dialog.kind === 'save') {
    return (
      <SaveDesignDialog
        mode={dialog.mode}
        draft={draft}
        onSave={cloud.saveAsNew}
        onClose={() => cloud.closeSaveDialog(dialog.next)}
      />
    )
  }

  return (
    <DesignsDialog
      currentId={workspace.kind === 'cloud' ? workspace.design.id : null}
      canSaveCurrent={workspace.kind === 'local'}
      onOpen={cloud.openDesign}
      onDelete={cloud.removeDesign}
      onSaveCurrent={() => cloud.setDialog({ kind: 'save', mode: 'save', next: null })}
      onClose={() => cloud.setDialog(null)}
    />
  )
}
