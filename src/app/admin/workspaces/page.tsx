'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Loader2, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';

interface WorkspaceRow {
  id: string;
  name: string;
  owner_email: string;
  seats: number;
  plan_id: string;
  status: string;
  whatsapp_connected: boolean;
  created_at: string;
}

export default function AdminWorkspacesPage() {
  const [rows, setRows] = useState<WorkspaceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/workspaces');
      const data = await res.json();
      setRows(data.workspaces ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const updateSub = async (
    accountId: string,
    patch: { plan_id?: string; status?: string },
  ) => {
    const res = await fetch('/api/admin/workspaces', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account_id: accountId, ...patch }),
    });
    if (res.ok) {
      toast.success('Workspace updated');
      setRows((prev) =>
        prev.map((r) => (r.id === accountId ? { ...r, ...patch } : r)),
      );
    } else {
      toast.error('Failed to update workspace');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.owner_email.toLowerCase().includes(q),
    );
  }, [rows, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Customer Workspaces
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage company accounts, subscription plans, and active/suspended status.
          </p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or email..."
            className="pl-8"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Seats</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Access</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((w) => (
                <TableRow key={w.id}>
                  <TableCell className="font-medium text-foreground">
                    <Link href={`/admin/workspaces/${w.id}`} className="hover:text-primary hover:underline">
                      {w.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{w.owner_email}</TableCell>
                  <TableCell className="font-mono text-xs">{w.seats}</TableCell>
                  <TableCell>
                    <Badge variant={w.whatsapp_connected ? 'default' : 'secondary'}>
                      {w.whatsapp_connected ? 'Connected' : 'Not Connected'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={w.plan_id}
                      onValueChange={(val) => val && void updateSub(w.id, { plan_id: val })}
                    >
                      <SelectTrigger className="h-8 w-32 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="starter">Starter</SelectItem>
                        <SelectItem value="growth">Growth</SelectItem>
                        <SelectItem value="pro">Pro</SelectItem>
                        <SelectItem value="enterprise">Enterprise</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={w.status}
                      onValueChange={(val) => val && void updateSub(w.id, { status: val })}
                    >
                      <SelectTrigger className="h-8 w-32 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="trialing">Trialing</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/admin/workspaces/${w.id}`}>
                      <Button variant="outline" size="sm" className="h-8 text-xs">
                        Manage
                        <ArrowUpRight className="ml-1 h-3 w-3" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
