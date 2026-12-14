/** MathematLab: a learning-first maths platform. Learn → Practice → Workspace. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Redirect, Route, Switch, useSearch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { BookProgressProvider } from "./book/BookProgressContext";
import { DojoProgressProvider } from "./contexts/DojoProgressContext";
import { LearnProgressProvider } from "./contexts/LearnProgressContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import BookLibraryPage from "./pages/BookLibraryPage";
import BookSectionPage from "./pages/BookSectionPage";
import DojoDetailPage from "./pages/DojoDetailPage";
import DojoModulePage from "./pages/DojoModulePage";
import DojoPage from "./pages/DojoPage";
import Home from "./pages/Home";
import LearnMapPage from "./pages/LearnMapPage";
import LessonPage from "./pages/LessonPage";
import WorkspacePage from "./pages/WorkspacePage";

/** The old standalone labs now live inside the lessons that explain them. */
const LAB_LESSON: Record<string, string> = {
  calculus: "derivative",
  trigonometry: "sine-cosine",
  "linear-algebra": "matrices",
  probability: "binomial",
};

function LabsRedirect() {
  const lab = new URLSearchParams(useSearch()).get("lab") ?? "";
  return <Redirect to={LAB_LESSON[lab] ? `/learn/${LAB_LESSON[lab]}` : "/learn"} replace />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/book" component={BookLibraryPage} />
      <Route path="/book/:sectionId" component={BookSectionPage} />
      <Route path="/learn" component={LearnMapPage} />
      <Route path="/learn/:conceptId" component={LessonPage} />
      <Route path="/dojo" component={DojoPage} />
      <Route path="/dojo/:dojoId" component={DojoDetailPage} />
      <Route path="/dojo/:dojoId/:moduleId" component={DojoModulePage} />
      <Route path="/workspace" component={WorkspacePage} />
      {/* Old addresses */}
      <Route path="/labs" component={LabsRedirect} />
      <Route path="/wolfram">
        <Redirect to="/workspace" replace />
      </Route>
      <Route path="/challenges">
        <Redirect to="/learn" replace />
      </Route>
      <Route path="/curriculum">
        <Redirect to="/learn" replace />
      </Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <LearnProgressProvider>
          <BookProgressProvider>
            <DojoProgressProvider>
              <TooltipProvider>
                <Toaster />
                <Router />
              </TooltipProvider>
            </DojoProgressProvider>
          </BookProgressProvider>
        </LearnProgressProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
