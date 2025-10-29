import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";

// Pages
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Materials from "./pages/Materials";
import Production from "./pages/Production";
import ProductionDetail from "./pages/ProductionDetail";
import Deliveries from "./pages/Deliveries";
import DeliveryDetail from "./pages/DeliveryDetail";
import EmployeeManagement from "./pages/EmployeeManagement";
import CreateOrder from "./pages/CreateOrder";

function Router() {
  return (
    <Switch>
      {/* Public landing page */}
      <Route path={"/"} component={Home} />
      
      {/* Dashboard routes */}
      <Route path={"/dashboard"}>
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      </Route>
      
      {/* Sales Module */}
      <Route path={"/customers"}>
        <DashboardLayout>
          <Customers />
        </DashboardLayout>
      </Route>
      
      <Route path={"/products"}>
        <DashboardLayout>
          <Products />
        </DashboardLayout>
      </Route>
      
      <Route path={"/orders"}>
        <DashboardLayout>
          <Orders />
        </DashboardLayout>
      </Route>
      
      <Route path={"/orders/:id"}>
        {(params) => (
          <DashboardLayout>
            <OrderDetail orderId={parseInt(params.id)} />
          </DashboardLayout>
        )}
      </Route>
      
      {/* Production Module */}
      <Route path={"/materials"}>
        <DashboardLayout>
          <Materials />
        </DashboardLayout>
      </Route>
      
      <Route path={"/production"}>
        <DashboardLayout>
          <Production />
        </DashboardLayout>
      </Route>
      
      <Route path={"/production/:id"}>
        {(params) => (
          <DashboardLayout>
            <ProductionDetail productionId={parseInt(params.id)} />
          </DashboardLayout>
        )}
      </Route>
      
      {/* Delivery Module */}
      <Route path={"/deliveries"}>
        <DashboardLayout>
          <Deliveries />
        </DashboardLayout>
      </Route>
      
      <Route path={"/deliveries/:id"}>
        {(params) => (
          <DashboardLayout>
            <DeliveryDetail deliveryId={parseInt(params.id)} />
          </DashboardLayout>
        )}
      </Route>
      
      {/* Admin Module */}
      <Route path={"/employees"}>
        <DashboardLayout>
          <EmployeeManagement />
        </DashboardLayout>
      </Route>
      
      {/* Create Order */}
      <Route path={"/orders/create"}>
        <DashboardLayout>
          <CreateOrder />
        </DashboardLayout>
      </Route>
      
      {/* 404 */}
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
