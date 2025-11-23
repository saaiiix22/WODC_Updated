export const routes = {
   // login: { path: "/login", label: "Login", protected: false },
   login: { path: "/", label: "Login", protected: false },

   dashboard: { path: "/dashboard", label: "Dashboard", protected: true },

   
   getDistrict:{path: "/get-district", label: "Get District", protected: true},
   block:{path: "/get-block", label: "Block District", protected: true},
   gramPanchayat:{path: "/get-gp", label: "Gram Panchayat Details", protected: true},
   municipality:{path: "/get-municipality", label: "Municipality Details", protected: true},
   ward:{path: "/get-ward", label: "Ward Details", protected: true},
   village:{path: "/get-village", label: "Village Details", protected: true},
   constituencyPage:{path: "/get-constituency", label: "Constituency Details", protected: true},
   proposalPage:{path: "/get-proposal", label: "Proposal Details", protected: true},
}