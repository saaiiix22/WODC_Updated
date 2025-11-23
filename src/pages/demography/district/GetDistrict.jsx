import React, { useState } from "react";
import Typography from "@mui/material/Typography";
import InputField from "../../../components/common/InputField";
import {
  districtList,
  getDistById,
  saveDistrictService,
  updateStatus,
} from "../../../services/demographyService";
import { encryptPayload } from "../../../crypto.js/encryption";
import { toast } from "react-toastify";
import ReusableDataTable from "../../../components/common/ReusableDataTable";
import { useEffect } from "react";
import { GoPencil } from "react-icons/go";
import { MdLockOutline } from "react-icons/md";
import { MdLockOpen } from "react-icons/md";
import ReusableDialog from "../../../components/common/ReusableDialog";
import { Accordion, AccordionDetails, AccordionSummary } from "../../../components/common/CommonAccordion";

const GetDistrict = () => {
  const [expanded, setExpanded] = useState("panel2");

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  // FORM HANDLING

  const [formData, setFormData] = useState({
    districtName: "",
    remark: "",
    districtId: null,
  });
  const { districtName, remark, districtId } = formData;
  const [errors, setErrors] = useState({});

  const handleChangeInput = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    let newErrors = {};
    if (!formData.districtName.trim())
      newErrors.districtName = "District name is required";
    if (!formData.remark.trim()) newErrors.remark = "Description is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        const payload = encryptPayload({
          districtName: districtName,
          remark: remark,
          districtId: districtId,
        });
        const res = await saveDistrictService(payload);
        console.log(res);
        if (res?.data.outcome && res.status === 200) {
          toast.success(res?.data.message);
          setExpanded("panel2");
          getDistrictList();
          setFormData({
            districtName: "",
            remark: "",
          });
        }
      } catch (error) {
        throw error;
      }
    }
  };
  const [tableData, setTableData] = useState([]);
  const getDistrictList = async () => {
    try {
      const payload = encryptPayload({ isActive: false });
      const res = await districtList(payload);
      console.log(res);
      setTableData(res?.data.data);
    } catch (error) {
      throw error;
    }
  };
  useEffect(() => {
    getDistrictList();
  }, []);

  const commonColumns = [
    {
      name: "Sl No",
      selector: (row, index) => index + 1,
      width: "80px",
      center: true,
    },
    {
      name: "Distict Code",
      selector: (row) => row.districtCode || "N/A",
    },
    {
      name: "District Name",
      selector: (row) => row.districtName || "N/A",
    },

    {
      name: "Status",
      selector: (row) => (row.isActive ? "Active" : "Inactive"),
    },
    {
      name: "Remarks",
      selector: (row) => row.remark || "N/A",
      sortable: true,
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
            // onClick={() => {console.log( row.districtId) }}
            onClick={() => {
              handleEditClick(row?.districtId);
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
              setDistrictId(row?.districtId);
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

  const handleEditClick = async (id) => {
    try {
      const encrypted = encryptPayload({ districtId: id });

      const res = await getDistById(encrypted);
      console.log(res);

      if (res?.status === 200 && res?.data.outcome) {
        setFormData(res?.data.data);
        setExpanded("panel1");
      }
      // console.log(res);
    } catch (error) {
      console.error(error);
    }
  };
  const [openModal, setOpenModal] = useState(false);
  const [districtStatusId, setDistrictId] = useState(null);
  const handleConfirmStatus = async () => {
    try {
      const payload = encryptPayload({ districtId: districtStatusId });
      const res = await updateStatus(payload);
      console.log(res);
      if (res?.status === 200 && res?.data.outcome) {
        toast.success(res?.data.message);
        setOpenModal(false)
      }
      getDistrictList();
    } catch (error) {
      throw error;
    }
  };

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
              color: "#141414",
            }}
          >
            Add District
          </Typography>
        </AccordionSummary>

        <AccordionDetails>
          <div className="p-3">
            <form className="grid grid-cols-12 gap-6">
              <div className="col-span-3">
                <InputField
                  label="District Name"
                  required={true}
                  name="districtName"
                  placeholder="Enter district name"
                  value={districtName}
                  onChange={handleChangeInput}
                  error={errors.districtName}
                />
              </div>

              <div className="col-span-3">
                <InputField
                  label="Description"
                  required={true}
                  textarea={true}
                  name="remark"
                  placeholder="Write something..."
                  value={remark}
                  onChange={handleChangeInput}
                  error={errors.remark}
                />
              </div>
            </form>
          </div>

          <div className="flex justify-center gap-2 text-[13px] bg-[#42001d0f] border-t border-[#ebbea6] px-4 py-3 rounded-b-md">
            <button
              onClick={handleSubmit}
              type="submit"
              className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 transition-all active:scale-95"
            >
              Submit
            </button>

            <button className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition-all active:scale-95">
              Back
            </button>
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
              color: "#141414",
            }}
          >
            District List
          </Typography>
        </AccordionSummary>

        <AccordionDetails>
          <ReusableDataTable data={tableData} columns={commonColumns} />
        </AccordionDetails>
      </Accordion>
      <ReusableDialog
        open={openModal}
        title="Change Status"
        description="Are you sure you want to change status?"
        onClose={() => setOpenModal(false)}
        onConfirm={handleConfirmStatus}
      />
    </div>
  );
};

export default GetDistrict;
