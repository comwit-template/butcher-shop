"use client";
import type { ColumnDef } from "@tanstack/react-table";
import { Alert } from "@/lib/components/ui/alert";
import { Badge } from "@/lib/components/ui/badge";
import { Button } from "@/lib/components/ui/button";
import { AdminPage, AdminPageHeader } from "@/services/admin/_components";
import {
  CommerceTable,
  CommerceToolbar,
  DateValue,
  FilterSelect,
  type ListQuery,
} from "@/services/admin/_components/commerce";
import type { InquiryStatus, InquiryView, ListFilter } from "@/lib/commerce";
export function InquiriesSection(props: {
  query: ListQuery<InquiryView>;
  filter: ListFilter;
  busy: boolean;
  error: string | null;
  onFilter(filter: Partial<ListFilter>): void;
  onPage(page: number): void;
  onRefresh(): void;
  onStatus(id: string, status: InquiryStatus): void;
}) {
  const columns: ColumnDef<InquiryView>[] = [
    {
      accessorKey: "organization",
      header: "문의한 곳",
      cell: ({ row }) => (
        <div className="min-w-32">
          <p className="font-medium">{row.original.organization}</p>
          <p className="text-caption text-muted-foreground">
            {row.original.name}
          </p>
          <a
            className="text-caption text-muted-foreground"
            href={`tel:${row.original.phone}`}
          >
            {row.original.phone}
          </a>
        </div>
      ),
    },
    {
      accessorKey: "items",
      header: "필요한 고기와 양",
      cell: ({ row }) => (
        <div className="max-w-md min-w-56">
          <p className="whitespace-pre-wrap break-words">
            {row.original.items}
          </p>
          {row.original.schedule && (
            <p className="text-caption text-muted-foreground">
              받고 싶은 날: {row.original.schedule}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "상태",
      cell: ({ row }) => (
        <Badge
          variant={row.original.status === "done" ? "success" : "secondary"}
        >
          {row.original.statusLabel}
        </Badge>
      ),
    },
    {
      accessorKey: "createdLabel",
      header: "받은 날",
      cell: ({ row }) => <DateValue value={row.original.createdLabel} />,
    },
    {
      id: "actions",
      header: "처리",
      cell: ({ row }) => {
        const next = row.original.status === "new" ? "done" : "new";
        return (
          <Button
            size="sm"
            variant="outline"
            disabled={props.busy}
            onClick={() => props.onStatus(row.original.id, next)}
          >
            {next === "done" ? "완료 처리" : "되돌리기"}
          </Button>
        );
      },
    },
  ];
  return (
    <AdminPage width="6xl">
      <AdminPageHeader title="대량 주문 문의" />
      {props.error ? <Alert tone="destructive">{props.error}</Alert> : null}
      <CommerceTable
        query={props.query}
        columns={columns}
        onPageChange={props.onPage}
        toolbar={
          <CommerceToolbar
            search={props.filter.search}
            onSearch={(search) => props.onFilter({ search })}
            onRefresh={props.onRefresh}
          >
            <FilterSelect
              value={props.filter.status}
              onChange={(status) => props.onFilter({ status })}
              options={[
                { value: "new", label: "새 문의" },
                { value: "done", label: "답변 완료" },
              ]}
            />
          </CommerceToolbar>
        }
      />
    </AdminPage>
  );
}
