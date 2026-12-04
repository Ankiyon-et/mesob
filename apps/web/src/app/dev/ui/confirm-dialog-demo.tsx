'use client';

import { useState } from 'react';
import { Button, ConfirmDialog } from '@bruh/ui';

export function ConfirmDialogDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open confirm dialog
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete this item?"
        description="This is a visual confirmation pattern. Feature behavior is wired later inside the owning module."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
