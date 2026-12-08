import { useState } from "react";
import { Search, Copy } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminOrganizations } from "@/hooks/useAdminData";
import { Skeleton } from "@/components/ui/skeleton";
import { TablePagination } from "@/components/admin/TablePagination";
import { format } from "date-fns";
import { AdminRenameOrganizationDialog } from "@/components/admin/AdminRenameOrganizationDialog";

export default function AdminOrganizations() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);

  const { data: orgs, isLoading } = useAdminOrganizations(
    pageSize + 1,
    page * pageSize,
    search || undefined
  );

  const hasMore = (orgs?.length ?? 0) > pageSize;
  const displayOrgs = orgs?.slice(0, pageSize) ?? [];

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(0);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Organizations</h1>
        <p className="text-muted-foreground">All organizations on the platform</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or slug..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="pl-9"
          />
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Organization</TableHead>
              <TableHead>Slug / ID</TableHead>
              <TableHead>Members</TableHead>
              <TableHead>Credits Purchased</TableHead>
              <TableHead>Available Credits</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                </TableRow>
              ))
            ) : displayOrgs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No organizations found
                </TableCell>
              </TableRow>
            ) : (
              displayOrgs.map((org) => (
                <TableRow key={org.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={org.logo_url ?? undefined} />
                        <AvatarFallback className="text-xs">
                          {org.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{org.name}</span>
                      <AdminRenameOrganizationDialog orgId={org.id} currentName={org.name} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono text-sm text-muted-foreground">{org.slug}</div>
                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(org.id);
                          toast.success("Organization ID copied to clipboard");
                        } catch {
                          toast.error("Failed to copy ID");
                        }
                      }}
                      className="font-mono text-[10px] text-muted-foreground/60 flex items-center gap-1 hover:text-primary transition-colors cursor-pointer"
                      title="Click to copy Organization ID"
                    >
                      {org.id}
                      <Copy className="h-3 w-3" />
                    </button>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{org.member_count}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatMinutes(Number(org.total_credits_purchased))}
                  </TableCell>
                  <TableCell>
                    <Badge variant={Number(org.available_credits) > 0 ? "default" : "outline"}>
                      {formatMinutes(Number(org.available_credits))}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(org.created_at), "MMM d, yyyy")}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          page={page}
          pageSize={pageSize}
          hasMore={hasMore}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
    </div>
  );
}
