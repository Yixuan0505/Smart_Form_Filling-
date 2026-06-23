import ApprovalConfig from './pages/ApprovalConfig.jsx';
import FillUserConfig from './pages/FillUserConfig.jsx';
import LogicConfig from './pages/LogicConfig.jsx';
import { HomeIcon, FileText, Edit3, GitBranch, BarChart3, Table, Users, Settings, LayoutTemplate } from 'lucide-react';
import Index from './pages/Index.jsx';
import TaskManagement from './pages/TaskManagement.jsx';
import TemplateManagement from './pages/TemplateManagement.jsx';
import FormDesigner from './pages/FormDesigner.jsx';
import FormFilling from './pages/FormFilling.jsx';
import ApprovalFlow from './pages/ApprovalFlow.jsx';
import Statistics from './pages/Statistics.jsx';
import ExcelDesigner from './pages/ExcelDesigner.jsx';
import Layout from './components/Layout.jsx';

/**
 * Central place for defining the navigation items. Used for navigation components and routing.
 */
export const navItems = [
  {
    title: "首页",
    to: "/",
    icon: <HomeIcon className="h-4 w-4" />,
    page: <Layout><Index /></Layout>,
  },
  {
    title: "任务管理",
    to: "/tasks",
    icon: <FileText className="h-4 w-4" />,
    page: <Layout><TaskManagement /></Layout>,
  },
  {
    title: "表单设计",
    to: "/designer",
    icon: <Edit3 className="h-4 w-4" />,
    page: <Layout><FormDesigner /></Layout>,
  },
  {
    title: "Excel设计器",
    to: "/excel-designer",
    icon: <Table className="h-4 w-4" />,
    page: <Layout><ExcelDesigner /></Layout>,
  },
  {
    title: "模板管理",
    to: "/templates",
    icon: <LayoutTemplate className="h-4 w-4" />,
    page: <Layout><TemplateManagement /></Layout>,
  },
  {
    title: "表单填写",
    to: "/fill/:taskId",
    icon: <FileText className="h-4 w-4" />,
    page: <Layout><FormFilling /></Layout>,
  },
  {
    title: "审批流程",
    to: "/approval",
    icon: <GitBranch className="h-4 w-4" />,
    page: <Layout><ApprovalFlow /></Layout>,
  },
  {
    title: "数据统计",
    to: "/statistics",
    icon: <BarChart3 className="h-4 w-4" />,
    page: <Layout><Statistics /></Layout>,
  },
  {
    title: "填报人员配置",
    to: "/fill-user-config",
    icon: <Users className="h-4 w-4" />,
    page: <Layout><FillUserConfig /></Layout>,
  },
  {
    title: "审批流程配置",
    to: "/approval-config",
    icon: <GitBranch className="h-4 w-4" />,
    page: <Layout><ApprovalConfig /></Layout>,
  },
  {
    title: "逻辑配置",
    to: "/logic-config",
    icon: <Settings className="h-4 w-4" />,
    page: <Layout><LogicConfig /></Layout>,
  },
];
