/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./Vendor.module.scss";
import { ICommonPageProps, IVendorData } from "../../../../types/Types";
import CustomTable from "../../../../shared/components/CustomTable/CustomTable";
import AddVendor from "../../components/AddVendor/AddVendor";
import CustomDialog from "../../../../shared/components/CustomDialog/CustomDialog";
import GlobalLoader from "../../../../shared/components/GlobalLoader/GlobalLoader";
import CustomDropdown from "../../../../shared/components/CustomDropdown/CustomDropdown";
import useVendor from "../../hooks/useVendor";
import { getVendorTableColumns } from "../../components/VendorTableColumns";

// Vendor page.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function Vendor(props: ICommonPageProps) {
  const { context } = props;
  const state = useVendor(props);
  const {
    selectedTypeOfService,
    setSelectedTypeOfService,
    selectedActiceVendor,
    setSelectedActiceVendor,
    searchText,
    setSearchText,
    vendorData,
    vendorDataLoading,
    vendorMode,
    setVendorMode,
    selectedVendor,
    setSelectedVendor,
    showVendorModal,
    setShowVendorModal,
    filteredVendorData,
    typeOfServiceOptions,
    fetchVendorsDetails,
    onAddNewVendorClick,
  } = state;
  const { columns } = getVendorTableColumns(props, state);

  return (
    <div className={styles.container}>
      <section className={styles.vendorHeader}>
        <h1 className={styles.pageTitle}>Vendor</h1>
        <button
          type="button"
          className={styles.addVendorButton}
          onClick={onAddNewVendorClick}
        >
          <i className="fa-solid fa-plus" />
          <span>Add Vendor</span>
        </button>
      </section>

      <section className={styles.vendorPanel}>
        <div className={styles.filterRow}>
          <div className={styles.filterGroup}>
            <CustomDropdown
              label=""
              id="typeOfService"
              value={selectedTypeOfService}
              onChange={(e) => setSelectedTypeOfService(e.value)}
              options={typeOfServiceOptions}
              //placeholder="Select Type"
              className={styles.filterDropdownVendor}
            />

            <CustomDropdown
              label=""
              id="status"
              value={selectedActiceVendor}
              onChange={(e) => setSelectedActiceVendor(e.value)}
              options={[
                { label: "Active", value: "Active" },
                { label: "Inactive", value: "Inactive" },
              ]}
              //placeholder="Select Type"
              className={styles.filterDropdownVendor}
            />
          </div>

          <div className={styles.filterActions}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Search..."
                className={styles.searchInput}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <i className="fa-solid fa-magnifying-glass" />
            </div>
            <button
              type="button"
              className={styles.filterResetBtn}
              onClick={() => {
                setSelectedTypeOfService("All");
                setSelectedActiceVendor("Active");
                setSearchText("");
                fetchVendorsDetails();
              }}
              aria-label="Reset filters and refresh vendors"
            >
              <i className="fa-solid fa-arrow-rotate-right" />
            </button>
          </div>
        </div>

        <div className={styles.content}>
          {vendorDataLoading ? (
            <GlobalLoader
              className={styles.loaderWrapper}
              imageClassName={styles.loaderImage}
            />
          ) : (
            <CustomTable
              value={filteredVendorData}
              dataKey={"Id"}
              loading={vendorDataLoading}
              paginator
              rows={10}
              emptyMessage="No data available"
              onRowClick={(e) => {
                setSelectedVendor(e.data as IVendorData);
                setVendorMode("VIEW");
                setShowVendorModal(true);
              }}
              columns={columns}
            />
          )}
        </div>
      </section>
      <CustomDialog
        title={
          vendorMode === "VIEW"
            ? "View Vendor"
            : vendorMode === "EDIT"
              ? "Edit Vendor"
              : "Add Vendor"
        }
        visible={showVendorModal}
        onHide={() => setShowVendorModal(false)}
        size="lg"
        animate
      >
        <AddVendor
          context={context}
          mode={vendorMode}
          onClose={() => setShowVendorModal(false)}
          onAddNewVendorClick={onAddNewVendorClick}
          fetchVendorsDetails={fetchVendorsDetails}
          selectedVendor={selectedVendor}
          setVendorMode={setVendorMode}
          vendorData={vendorData}
        />
      </CustomDialog>
    </div>
  );
}

export default Vendor;
