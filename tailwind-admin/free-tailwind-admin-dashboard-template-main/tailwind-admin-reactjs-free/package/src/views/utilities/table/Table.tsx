import TableComp from 'src/components/utilities/table';
import CheckboxTable from 'src/components/utilities/table/CheckboxTable';
import { EmployeesData } from 'src/components/utilities/table/data';
import { DataTable } from 'src/components/utilities/table/DataTable';
import HoverTable from 'src/components/utilities/table/HoverTable';
import StripedRowTable from 'src/components/utilities/table/StripedRowTable';
import BreadcrumbComp from 'src/layouts/full/shared/breadcrumb/BreadcrumbComp';
const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Table',
  },
];
const Notes = () => {
  return (
    <>
      <BreadcrumbComp title="Table" items={BCrumb} />
      <div className="flex gap-6 flex-col ">
        <DataTable data={EmployeesData} />
        <TableComp />
        <StripedRowTable />
        <HoverTable />
        <CheckboxTable />
      </div>
    </>
  );
};

export default Notes;
