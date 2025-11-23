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
  constituencyListService,
  editConstituencyService,
  saveUpdateConstituency,
  toggleConstituencyStatusService,
} from "../../services/constituencyService";
import ReusableDialog from "../../components/common/ReusableDialog";
import { Accordion, AccordionDetails, AccordionSummary } from "../../components/common/CommonAccordion";



const ConstituencyPage = () => {
  const [expanded, setExpanded] = useState("panel2");

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  // FORM HANDLING

  const [formData, setFormData] = useState({
    consId: null,
    consName: "",
    remarks: "",
    districtId: "",
  });
  const { consId, consName, remarks, districtId } = formData;

  const [distOptions, setDistOptions] = useState([]);
  const getDistOptions = async () => {
    try {
      const payload = encryptPayload({ isActive: true });
      const res = await getAllDists(payload);
      setDistOptions(res?.data.data);
    } catch (error) {
      throw error;
    }
  };

  const handleChangeInput = async (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const sendData = {
      consId: consId,
      consName: consName,
      remarks: remarks,
      district: {
        districtId: districtId,
      },
    };
    try {
      const payload = encryptPayload(sendData);
      const res = await saveUpdateConstituency(payload);
      console.log(res);
      if (res?.status === 200 && res?.data.outcome) {
        getTableData();
        toast.success(res?.data.message);
        setFormData({
          consId: null,
          consName: "",
          remarks: "",
          districtId: "",
        });
        setExpanded("panel2");
      } else {
        toast.error(res?.data.message);
        setFormData({
          consId: null,
          consName: "",
          remarks: "",
          districtId: "",
        });
      }
    } catch (error) {
      toast.error(res?.data.message);
      throw error;
    }
    // console.log(sendData);
  };

  const [tableData, setTableData] = useState([]);
  const getTableData = async () => {
    try {
      const payload = encryptPayload({ isActive: false });
      const res = await constituencyListService(payload);
      console.log(res);

      setTableData(res?.data.data);
    } catch (error) {
      throw error;
    }
  };

  const constituencyColumn = [
    {
      name: "Sl No",
      selector: (row, index) => index + 1,
      width: "80px",
      center: true,
    },
    {
      name: "Constituency Name",
      selector: (row) => row.consName || "N/A",
    },
    {
      name: "District Name",
      selector: (row) => row.district.districtName || "N/A",
    },
    {
      name: "Status",
      selector: (row) => (row.isActive ? "Active" : "Inactive"),
    },
    {
      name: "Remarks",
      selector: (row) => row.remarks || "N/A",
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
            onClick={() => {
              handleEditClick(row?.consId);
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
              setOpenModal(true)
              setConstituencyStatusId(row?.consId)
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
  const [constituencyStatusId, setConstituencyStatusId] = useState(null);
  const toggleStatus = async () => {
    setOpenModal(false)
    try {
      const payload = encryptPayload({ consId: constituencyStatusId });
      const res = await toggleConstituencyStatusService(payload);
      console.log(res);
      if (res?.status === 200 && res?.data.outcome) {
        getTableData();
        toast.success(res?.data.message);
      }
    } catch (error) {
      throw error;
    }
  };
  const handleEditClick = async (id) => {
    try {
      const payload = encryptPayload({
        consId: id,
      });
      const res = await editConstituencyService(payload);
      console.log(res);
      if (res?.data.outcome && res?.status === 200) {
        const details = res?.data.data;
        setFormData({
          consId: details?.consId || null,
          consName: details?.consName || "",
          remarks: details?.remarks || "",
          districtId: details?.district.districtId || "",
        });
        setExpanded("panel1");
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
            Add Constituency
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
                <InputField
                  label="Constituency Name"
                  required={true}
                  name="consName"
                  placeholder="Constituency Name"
                  value={consName}
                  onChange={handleChangeInput}
                  // error={errors.remark}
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
            Constituency List
          </Typography>
        </AccordionSummary>

        <AccordionDetails>
          <ReusableDataTable data={tableData} columns={constituencyColumn} />
        </AccordionDetails>
      </Accordion>
      <ReusableDialog
        open={openModal}
        title="Change Status"
        description="Are you sure you want to change status?"
        onClose={() => setOpenModal(false)}
        onConfirm={toggleStatus}
      />
    </div>
  );
};

export default ConstituencyPage;
