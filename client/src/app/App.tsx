import { Switch, Route, Redirect } from "wouter";
import { DashboardLayout } from "@/shared/components/layouts/DashboardLayout";
import Dashboard from "./features/dashboard/Dashboard";
import Settings from "./features/settings/Settings";
import { ThemeCustomizer } from "./features/settings/ThemeCustomizer";
import Agent from "./features/agent/Agent";
import Billing from "./features/billing/Billing";
import Crm from "./features/crm/Crm";
import Projects from "./features/projects/Projects";
import Analytics from "./features/analytics/Analytics";
import Calendar from "./features/calendar/Calendar";
import Files from "./features/files/Files";
import Expenses from "./features/expenses/Expenses";
import KnowledgeBase from "./features/knowledge-base/KnowledgeBase";
import Notifications from "./features/notifications/Notifications";
import Team from "./features/team/Team";
import AdminDashboard from "./features/admin/AdminDashboard";
import UserManagement from "./features/admin/UserManagement";
import SubscriptionManagement from "./features/admin/SubscriptionManagement";

export default function AppRouter() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/settings" component={Settings} />
        <Route path="/agent" component={Agent} />
        <Route path="/billing" component={Billing} />
        <Route path="/crm" component={Crm} />
        <Route path="/projects" component={Projects} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/files" component={Files} />
        <Route path="/expenses" component={Expenses} />
        <Route path="/knowledge-base" component={KnowledgeBase} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/team" component={Team} />

        {/* Admin Routes */}
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/users" component={UserManagement} />
        <Route path="/admin/subscriptions" component={SubscriptionManagement} />
        <Route path="/admin/theme" component={ThemeCustomizer} />

        {/* Redirect unknown routes to dashboard */}
        <Route path="/:rest*">
          {() => <Redirect to="/dashboard" />}
        </Route>
      </Switch>
    </DashboardLayout>
  );
}
