import React, { Suspense } from "react";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import Garage from "./components/Garage";
import CarDetails from "./components/CarDetails";
import Loader from "./components/Loader";

function App() {
  return (
    <Router>
      <Suspense fallback={<Loader />}>
        <Switch>
          <Route path="/" exact component={Garage} />
          <Route path="/car/:registrationNumber" component={CarDetails} />
          {import.meta.env.DEV && (
            <Route
              path="/preview"
              component={React.lazy(() =>
                import("./components/ReportPreview")
              )}
            />
          )}
        </Switch>
      </Suspense>
    </Router>
  );
}

export default App;
