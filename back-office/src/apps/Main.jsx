import * as React from "react";
import PropTypes from "prop-types";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { createTheme } from "@mui/material/styles";
import DashboardIcon from "@mui/icons-material/Dashboard";


import { AppProvider } from "@toolpad/core/AppProvider";
import { DashboardLayout } from "@toolpad/core/DashboardLayout";

import ThumbsUpDownIcon from "@mui/icons-material/ThumbsUpDown";
import CoronavirusIcon from "@mui/icons-material/Coronavirus";
import OpacityIcon from "@mui/icons-material/Opacity";
import GrassIcon from "@mui/icons-material/Grass";
import PeopleIcon from "@mui/icons-material/People";
import FeedbackIcon from "@mui/icons-material/Feedback";
import BiotechIcon from "@mui/icons-material/Biotech";
import ScienceIcon from "@mui/icons-material/Science";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import MyLogo from "../assets/farmbot.png";

const NAVIGATION = [
  {
    kind: "header",
    title: "Main items",
  },
  {
    segment: "",
    title: "Dashboard",
    icon: <DashboardIcon />,
  },
  {
    segment: "crops",
    title: "Crops",
    icon: <GrassIcon />,
  },
  {
    segment: "users",
    title: "Users",
    icon: <PeopleIcon />,
  },
  {
    segment: "feedback-messages",
    title: "Feedback messages",
    icon: <FeedbackIcon />,
  },
  {
    segment: "feedback-prediction",
    title: "Prediction Feedback",
    icon: <ThumbsUpDownIcon  />,
  },
  {
    segment: "diseases",
    title: "Diseases",
    icon: <CoronavirusIcon />,
  },
  {
    segment: "diseases-crops",
    title: "Diseases Crops",
    icon: <BiotechIcon />,
  },
  {
    segment: "substances",
    title: "Substance",
    icon: <ScienceIcon />,
  },
  {
    segment: "recommendations",
    title: "Recommendations",
    icon: <TipsAndUpdatesIcon />,
  },
  {
    segment: "Irrigations",
    title: "Irrigations",
    icon: <OpacityIcon />,
  },
  {
    kind: "divider",
  },
  {
    kind: "header",
    title: "Analytics",
  },
  // {
  //   segment: 'reports',
  //   title: 'Reports',
  //   icon: <BarChartIcon />,
  //   children: [
  //     {
  //       segment: 'sales',
  //       title: 'Sales',
  //       icon: <DescriptionIcon />,
  //     },
  //     {
  //       segment: 'traffic',
  //       title: 'Traffic',
  //       icon: <DescriptionIcon />,
  //     },
  //   ],
  // },
  // {
  //   segment: 'integrations',
  //   title: 'Integrations',
  //   icon: <LayersIcon />,
  // },
];

const demoTheme = createTheme({
  cssVariables: {
    colorSchemeSelector: "data-toolpad-color-scheme",
  },
  colorSchemes: { light: true, dark: true },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 600,
      lg: 1200,
      xl: 1536,
    },
  },
});

function DemoPageContent({ pathname }) {
  return (
    <Box
      sx={{
        py: 4,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <Typography>Dashboard content for {pathname}</Typography>
    </Box>
  );
}

DemoPageContent.propTypes = {
  pathname: PropTypes.string.isRequired,
};

function Main(props) {
  const { user,setUser } = props;
  const navigate = useNavigate();
  const location = useLocation();
  const router = {
    pathname: location.pathname,
    navigate: (path) => navigate(path),
  };

  const [session, setSession] = React.useState({
    user: {
      name: user?.fullName || 'Admin',
      email: user?.email || '',
      image: user?.profileImageUrl,
    },
  });

  const authentication = React.useMemo(() => {
    
    return {
      signIn: () => {
        setSession({
          user: {
            name: user?.fullName || 'Admin',
      email: user?.email || '',
      image: user?.profileImageUrl,
          },
        });
      },
      signOut: () => {
        setUser(null);
        localStorage.removeItem('token');
        setSession(null);
      },
    };
  }, []);

  return (
    <AppProvider
    session={session}
    authentication={authentication}
      navigation={NAVIGATION}
      router={router}
      theme={demoTheme}
      branding={{
        logo: <img src={MyLogo} alt="FARMBOT logo" />,
        title: "FARMBOT Back-Office",
        homeUrl: "/",
      
      }}
    >
      <DashboardLayout>
        <Outlet />
      </DashboardLayout>
    </AppProvider>
  );
}

Main.propTypes = {
  /**
   * Injected by the documentation to work in an iframe.
   * Remove this when copying and pasting into your project.
   */
  window: PropTypes.func,
};

export default Main;
