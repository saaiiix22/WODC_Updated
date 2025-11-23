import React, { useState } from "react";
import Typography from "@mui/material/Typography";
import InputField from "../../components/common/InputField";
import { encryptPayload } from "../../crypto.js/encryption";
import { toast } from "react-toastify";
import ReusableDataTable from "../../components/common/ReusableDataTable";
import { useEffect } from "react";
import { GoPencil } from "react-icons/go";
import { MdLockOutline } from "react-icons/md";
import { MdLockOpen } from "react-icons/md";
import SelectField from "../../components/common/SelectField";
import { getAllDists } from "../../services/blockService";
import {
  editWardListService,
  getMunicipalityViaDistrictsService,
  saveUpdateWardService,
  toggleWardStatusService,
  wardListService,
} from "../../services/wardService";
import ReusableDialog from "../../components/common/ReusableDialog";
import { Accordion, AccordionDetails, AccordionSummary } from "../../components/common/CommonAccordion";


const Ward = () => {
  const [expanded, setExpanded] = useState("panel2");

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  // FORM HANDLING

  const [formData, setFormData] = useState({
    districtId: "",
    municipalityId: "",
    wardName: "",
    remarks: "",
    wardId: null,
  });
  const { districtId, wardName, remarks, municipalityId, wardId } = formData;
  const [distOptions, setDistOptions] = useState([]);
  const [municipalityOptions, setMunicipalityOptions] = useState([]);
  const getDistOptions = async () => {
    try {
      const payload = encryptPayload({ isActive: true });
      const res = await getAllDists(payload);
      console.log(res);

      setDistOptions(res?.data.data);
    } catch (error) {
      throw error;
    }
  };
  const handleChangeInput = async (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (name === "districtId") {
      try {
        const payload = encryptPayload({
          districtId: value,
          isActive: true,
        });
        const res = await getMunicipalityViaDistrictsService(payload);
        // console.log(res?.data.data);
        setMunicipalityOptions(res?.data.data);
      } catch (error) {
        throw error;
      }
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    // console.log(formData);
    const sendData = {
      wardName: wardName,
      remarks: remarks,
      municipality: {
        municipalityId: municipalityId,
      },
      wardId: wardId,
    };
    try {
      const payload = encryptPayload(sendData);
      const res = await saveUpdateWardService(payload);
      console.log(res);
      if (res?.status === 200 && res?.data.outcome) {
        toast.success(res?.data.message);
        setFormData({
          districtId: "",
          municipalityId: "",
          wardName: "",
          remarks: "",
        });
        setExpanded("panel2");
        getTableData();
      } else {
        toast.error(res?.data.message);
        setFormData({
          districtId: "",
          municipalityId: "",
          wardName: "",
          remarks: "",
        });
      }
    } catch (error) {
      throw error;
    }
  };
  const [tableData, setTableData] = useState([]);
  const getTableData = async () => {
    try {
      const payload = encryptPayload({ isActive: false });
      const res = await wardListService(payload);
      // console.log(res?.data.data);
      setTableData(res?.data.data);
    } catch (error) {
      throw error;
    }
  };
  // console.log(tableData);

  const wardColumns = [
    {
      name: "Sl No",
      selector: (row, index) => index + 1,
      width: "80px",
      center: true,
    },
    {
      name: "District Name",
      selector: (row) => row.municipality.district.districtName || "N/A",
    },
    {
      name: "Municipality Name",
      selector: (row) => row.municipality.municipalityName || "N/A",
    },
    {
      name: "Ward Name ",
      selector: (row) => row.wardName || "N/A",
      sortable: true,
    },

    {
      name: "Remarks",
      selector: (row) => row.remarks || "N/A",
      sortable: true,
    },
    {
      name: "Status",
      selector: (row) => (row.isActive ? "Active" : "Inactive"),
    },
    {
      name: "Action",

      width: "120px",
      cell: (row) => (
        <div className="flex items-center gap-2">
          {/* EDIT BUTTON */}
          <button
            type="button"
            className="flex items-center justify-center h-8 w-8 bg-blue-500/25 text-blue-500 rounded-full"
            onClick={() => {
              handleEditClick(row?.wardId);
            }}
          >
            <GoPencil className="w-4 h-4" />
          </button>

          {/* ACTIVE / INACTIVE BUTTON */}
          <button
            className={`flex items-center justify-center h-8 w-8 rounded-full text-white
                  ${
                    row.isActive
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
            onClick={() => {
              setOpenModal(true);
              setSelectedWardId(row?.wardId);
              // toggleStatus(row?.wardId)
            }}
          >
            {row.isActive ? (
              <MdLockOutline className="w-4 h-4" />
            ) : (
              <MdLockOpen className="w-4 h-4" />
            )}
          </button>
        </div>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
  ];
  const [openModal, setOpenModal] = useState(false);
  const [selectedWardId, setSelectedWardId] = useState(null);
  const toggleStatus = async (id) => {
    try {
      const payload = encryptPayload({ wardId: id });
      const res = await toggleWardStatusService(payload);
      console.log(res);
      if (res?.status === 200 && res?.data.outcome) {
        toast.success(res?.data.message);
        getTableData();
      } else {
        toast.error(res?.data.message);
      }
    } catch (error) {
      throw error;
    }
  };
  const handleConfirmStatus = async () => {
    try {
      const payload = encryptPayload({ wardId: selectedWardId });
      const res = await toggleWardStatusService(payload);

      if (res?.status === 200 && res?.data.outcome) {
        toast.success(res?.data.message);
        getTableData();
      } else {
        toast.error(res?.data.message);
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setOpenModal(false);
      setSelectedWardId(null);
    }
  };
  const handleEditClick = async (id) => {
    try {
      const payload = encryptPayload({ wardId: id });
      const res = await editWardListService(payload);
      console.log(res);
      if (res?.status === 200 && res?.data.outcome) {
        getTableData();
        const wardDetails = res?.data.data;

        if (wardDetails) {
          const distId = wardDetails.municipality.district.districtId;

          setFormData({
            districtId: distId,
            municipalityId: wardDetails.municipality.municipalityId || "",
            wardName: wardDetails.wardName || "",
            remarks: wardDetails.remarks || "",
            wardId: wardDetails.wardId || null,
          });

          const muniPayload = encryptPayload({
            districtId: distId,
            isActive: true,
          });
          const muniRes = await getMunicipalityViaDistrictsService(muniPayload);

          setMunicipalityOptions(muniRes?.data?.data || []);

          setExpanded("panel1");
        }
      }
    } catch (error) {
      throw error;
    }
  };

  useEffect(() => {
    getDistOptions();
    getTableData();
  }, []);

  return (
    <div className="mt-3">
      {/* ---------- Accordion 1: Get District Form ---------- */}
      <Accordion
        expanded={expanded === "panel1"}
        onChange={handleChange("panel1")}
      >
        <AccordionSummary
          arrowcolor="#fff"
          sx={{
            backgroundColor: "#f4f0f2",
          }}
        >
          <Typography
            component="span"
            sx={{
              fontSize: "14px",
              color: "#3c001b",
            }}
          >
            Add Ward
          </Typography>
        </AccordionSummary>

        <AccordionDetails>
          <div className="p-3">
            <form className="grid grid-cols-12 gap-6" onSubmit={handleSubmit}>
              <div className="col-span-3">
                <SelectField
                  label="Select District"
                  required={true}
                  name="districtId"
                  value={districtId}
                  onChange={handleChangeInput}
                  options={distOptions?.map((d) => ({
                    value: d.districtId,
                    label: d.districtName,
                  }))}
                  // error={errors.districtId}
                  placeholder="Select an option"
                />
              </div>

              <div className="col-span-3">
                <SelectField
                  label="Municipality Name"
                  required={true}
                  name="municipalityId"
                  value={municipalityId}
                  onChange={handleChangeInput}
                  options={municipalityOptions?.map((m) => ({
                    value: m.municipalityId,
                    label: m.municipalityName,
                  }))}
                  disabled={districtId ? false : true}
                  // error={errors.districtId}
                  placeholder="Select an option"
                />
              </div>

              <div className="col-span-3">
                <InputField
                  label="Ward Name"
                  required={true}
                  name="wardName"
                  placeholder="Enter Ward Name"
                  value={wardName}
                  onChange={handleChangeInput}
                  // error={errors.blocklgdCode}
                />
              </div>

              <div className="col-span-3">
                <InputField
                  label="Description"
                  required={true}
                  textarea={true}
                  name="remarks"
                  placeholder="Write something..."
                  value={remarks}
                  onChange={handleChangeInput}
                  // error={errors.remark}
                />
              </div>

              <div className="col-span-12">
                <div className="flex justify-center gap-2 text-[13px] bg-[#42001d0f] border-t border-[#ebbea6] px-4 py-3 rounded-b-md">
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 transition-all active:scale-95"
                  >
                    Submit
                  </button>

                  <button className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition-all active:scale-95">
                    Back
                  </button>
                </div>
              </div>
            </form>
          </div>
        </AccordionDetails>
      </Accordion>

      {/* ---------- Accordion 2: District List ---------- */}
      <Accordion
        expanded={expanded === "panel2"}
        onChange={handleChange("panel2")}
      >
        <AccordionSummary
          sx={{
            backgroundColor: "#f4f0f2",
          }}
        >
          <Typography
            component="span"
            sx={{
              fontSize: "14px",
              color: "#3c001b",
            }}
          >
            Ward List
          </Typography>
        </AccordionSummary>

        <AccordionDetails>
          <ReusableDataTable data={tableData} columns={wardColumns} />
        </AccordionDetails>
        <ReusableDialog
          open={openModal}
          title="Change Status"
          description="Are you sure you want to change status?"
          onClose={() => setOpenModal(false)}
          onConfirm={handleConfirmStatus}
        />
      </Accordion>
    </div>
  );
};

export default Ward;
