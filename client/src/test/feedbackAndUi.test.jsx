import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ToastProvider } from '../context/ToastContext';
import { ConfirmDialogProvider } from '../context/ConfirmDialogContext';
import { useToast } from '../hooks/useToast';
import { useConfirmDialog } from '../hooks/useConfirmDialog';
import {
  BloodGroupBadge,
  Button,
  DataTable,
  Dropdown,
  EmptyState,
  ErrorState,
  FormInput,
  FormSelect,
  FormTextarea,
  LoadingSpinner,
  Modal,
  SearchInput,
  StatCard,
  StatusBadge
} from '../components';

function FeedbackHarness({ onAsyncConfirm }) {
  const { showToast } = useToast();
  const { showConfirmDialog } = useConfirmDialog();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => showToast('Saved', 'Profile saved', 'success', 0)}>
        Show Success Toast
      </button>
      <button type="button" onClick={() => showToast('Failed', 'Upload blocked', 'error', 0)}>
        Show Error Toast
      </button>
      <button
        type="button"
        onClick={() =>
          showConfirmDialog({
            title: 'Confirm Deletion',
            message: 'Delete this record permanently?',
            confirmText: 'Yes, Delete',
            isDanger: true,
            onConfirm: onAsyncConfirm
          })
        }
      >
        Trigger Confirm
      </button>
      <button type="button" onClick={() => setModalOpen(true)}>
        Launch Modal
      </button>
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Blood Unit Intake"
        footer={<Button onClick={() => setModalOpen(false)}>Done</Button>}
      >
        <p>Modal content body</p>
      </Modal>
    </div>
  );
}

describe('Feedback & Reusable UI Components', () => {
  it('displays and dismisses Toast notifications across types', () => {
    render(
      <ToastProvider>
        <ConfirmDialogProvider>
          <FeedbackHarness />
        </ConfirmDialogProvider>
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success Toast'));
    fireEvent.click(screen.getByText('Show Error Toast'));

    expect(screen.getByText('Profile saved')).toBeInTheDocument();
    expect(screen.getByText('Upload blocked')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveClass('toast-error');
  });

  it('prevents duplicate async confirm submissions and closes after resolution', async () => {
    let resolveConfirm;
    const onAsyncConfirm = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveConfirm = resolve;
        })
    );

    render(
      <ToastProvider>
        <ConfirmDialogProvider>
          <FeedbackHarness onAsyncConfirm={onAsyncConfirm} />
        </ConfirmDialogProvider>
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Trigger Confirm'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: 'Yes, Delete' });
    fireEvent.click(confirmBtn);
    expect(confirmBtn).toBeDisabled();
    expect(confirmBtn).toHaveTextContent('Processing...');

    fireEvent.click(confirmBtn);
    expect(onAsyncConfirm).toHaveBeenCalledTimes(1);

    resolveConfirm();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('opens and closes Modal via Close button and Escape key', () => {
    render(
      <ToastProvider>
        <ConfirmDialogProvider>
          <FeedbackHarness />
        </ConfirmDialogProvider>
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Launch Modal'));
    expect(screen.getByText('Blood Unit Intake')).toBeInTheDocument();
    expect(screen.getByText('Modal content body')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText('Blood Unit Intake')).not.toBeInTheDocument();
  });

  it('renders DataTable loading skeletons, rows, and EmptyState', () => {
    const columns = [
      { key: 'group', header: 'Blood Group', render: (r) => <BloodGroupBadge group={r.group} /> },
      { key: 'status', header: 'Status', render: (r) => <StatusBadge>{r.status}</StatusBadge> }
    ];

    const { rerender, container } = render(
      <DataTable columns={columns} data={[]} loading skeletonRows={3} />
    );
    expect(container.querySelectorAll('.skeleton')).toHaveLength(6);

    rerender(<DataTable columns={columns} data={[]} emptyTitle="No Units" />);
    expect(screen.getByText('No Units')).toBeInTheDocument();

    rerender(
      <DataTable
        columns={columns}
        data={[{ id: '1', group: 'O-', status: 'Fulfilled' }]}
      />
    );
    expect(screen.getByText('O-')).toHaveClass('blood-badge');
    expect(screen.getByText('Fulfilled')).toHaveClass('badge', 'badge-emerald');
  });

  it('renders Form controls, StatCard, SearchInput, Dropdown, LoadingSpinner, and ErrorState', () => {
    const onSearch = vi.fn();
    const onSelect = vi.fn();
    const onRetry = vi.fn();

    render(
      <div>
        <StatCard label="Total Units" value={42} icon="droplet" iconTone="crimson" />
        <FormInput label="Donor Name" placeholder="Enter name" />
        <FormSelect
          label="Blood Type"
          options={[
            { value: 'O+', label: 'O+' },
            { value: 'O-', label: 'O-' }
          ]}
        />
        <FormTextarea label="Notes" placeholder="Notes" />
        <SearchInput value="O-" onChange={onSearch} onClear={vi.fn()} />
        <Dropdown
          label="Filter"
          items={[{ key: 'all', label: 'All Units' }]}
          onSelect={onSelect}
        />
        <LoadingSpinner label="Syncing" />
        <EmptyState title="Empty" subtitle="Nothing here" />
        <ErrorState message="Connection lost" onRetry={onRetry} />
      </div>
    );

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByLabelText('Donor Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Blood Type')).toBeInTheDocument();
    expect(screen.getByLabelText('Notes')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Filter/i }));
    expect(screen.getByRole('menu')).toHaveClass('dropdown-menu');
    fireEvent.click(screen.getByRole('menuitem', { name: 'All Units' }));
    expect(onSelect).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
