import React from "react";
import { Route, Routes } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import { routes } from "./routeConfig";
import ProtectedRoutes from "../components/ProtectedRoutes";
import Login from "../pages/auth/Login";
import Dashboard from "../pages/Dashboard";
import MainLayout from "../layouts/MainLayout";
import GetDistrict from "../pages/demography/district/GetDistrict";
import Block from "../pages/demography/Block";
import GramPanchayatPage from "../pages/demography/GramPanchayatPage";
import Municipality from "../pages/demography/Municipality";
import Ward from "../pages/demography/Ward";
import VillagePage from "../pages/demography/VillagePage";
import ConstituencyPage from "../pages/demography/ConstituencyPage";
import Proposal from "../pages/demography/Proposal";

const AppRouter = () => {
  return (
    <div>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path={routes.login.path} element={<Login />} />
        </Route>
        {/* <Route element={<ProtectedRoutes />}> */}
          <Route element={<MainLayout />}>
            <Route path={routes.dashboard.path} element={<Dashboard />} />
            <Route path={routes.getDistrict.path} element={<GetDistrict />} />
            <Route path={routes.block.path} element={<Block />} />
            <Route path={routes.gramPanchayat.path} element={<GramPanchayatPage />} />
            <Route path={routes.municipality.path} element={<Municipality />} />
            <Route path={routes.ward.path} element={<Ward />} />
            <Route path={routes.village.path} element={<VillagePage />} />
            <Route path={routes.constituencyPage.path} element={<ConstituencyPage />} />
            <Route path={routes.proposalPage.path} element={<Proposal />} />
          </Route>
        {/* </Route> */}
      </Routes>
    </div>
  );
};

export default AppRouter;
