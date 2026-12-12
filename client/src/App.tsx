/** Operational Modernism: multipage interactive mathematics platform. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ProgressProvider } from "./contexts/ProgressContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import LabsPage from "./pages/LabsPage";
import WolframPage from "./pages/WolframPage";
import DojoPage from "./pages/DojoPage";
import DojoDetailPage from "./pages/DojoDetailPage";
import DojoModulePage from "./pages/DojoModulePage";
import { DojoProgressProvider } from "./contexts/DojoProgressContext";
import ChallengesPage from "./pages/ChallengesPage";
import CurriculumPage from "./pages/CurriculumPage";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/labs" component={LabsPage} />
      <Route path="/wolfram" component={WolframPage} />
      <Route path="/dojo" component={DojoPage} />
      <Route path="/dojo/:dojoId" component={DojoDetailPage} />
      <Route path="/dojo/:dojoId/:moduleId" component={DojoModulePage} />
      <Route path="/challenges" component={ChallengesPage} />
      <Route path="/curriculum" component={CurriculumPage} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <ProgressProvider>
          <DojoProgressProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </DojoProgressProvider>
        </ProgressProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
