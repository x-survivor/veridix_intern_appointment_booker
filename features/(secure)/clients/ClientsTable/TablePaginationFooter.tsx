"use client";

import {
  TablePaginationFooter as SharedTablePaginationFooter,
  type TablePaginationFooterProps,
} from "@/shared/components/tablePaginationFooter";

const TablePaginationFooter = (
  props: Omit<TablePaginationFooterProps, "itemLabel">,
) => {
  return <SharedTablePaginationFooter {...props} itemLabel="patients" />;
};

export { TablePaginationFooter };
