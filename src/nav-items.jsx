import ApprovalConfig from './pages/ApprovalConfig.jsx';
import FillUserConfig from './pages/FillUserConfig.jsx';
import LogicConfig from './pages/LogicConfig.jsx';
import TaskDetail from './pages/TaskDetail.jsx';
import ApprovalDetail from './pages/ApprovalDetail.jsx';
import { HomeIcon, FileText, Edit3, GitBranch, BarChart3, Table, Users, Settings, LayoutTemplate, FolderOpen, ShieldCheck, ScrollText, Database } from 'lucide-react';
import Index from './pages/Index.jsx';
import TaskManagement from './pages/TaskManagement.jsx';
import TemplateManagement from './pages/TemplateManagement.jsx';
import DocumentCenter from './pages/DocumentCenter.jsx';
import PermissionCenter from './pages/PermissionCenter.jsx';
import FormDesigner from './pages/FormDesigner.jsx';
import FormFilling from './pages/FormFilling.jsx';
import ApprovalFlow from './pages/ApprovalFlow.jsx';
import Statistics from './pages/Statistics.jsx';
import ExcelDesigner from './pages/ExcelDesigner.jsx';
import AuditLog from './pages/AuditLog.jsx';
import PersonalDataCenter from './pages/PersonalDataCenter.jsx';
import FillMap from './pages/FillMap.jsx';
import EscalationManagement from './pages/EscalationManagement.jsx';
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
    title: "任务详情",
    to: "/tasks/:id",
    icon: <FileText className="h-4 w-4" />,
    page: <Layout><TaskDetail /></Layout>,
  },
  {
    title: "审批详情",
    to: "/approval/:id",
    icon: <GitBranch className="h-4 w-4" />,
    page: <Layout><ApprovalDetail /></Layout>,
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
    title: "文档中心",
    to: "/documents",
    icon: <FolderOpen className="h-4 w-4" />,
    page: <Layout><DocumentCenter /></Layout>,
  },
  {
    title: "个人数据中心",
    to: "/personal-data",
    icon: <Database className="h-4 w-4" />,
    page: <Layout><PersonalDataCenter /></Layout>,
  },
  {
    title: "权限中心",
    to: "/permissions",
    icon: <ShieldCheck className="h-4 w-4" />,
    page: <Layout><PermissionCenter /></Layout>,
  },
  {
    title: "表单填写",
    to: "/fill/:taskId",
    icon: <FileText className="h-4 w-4" />,
    page: <Layout><FormFilling /></Layout>,
  },
  {
    title: "流程中心",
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
    title: "填报地图",
    to: "/fill-map",
    icon: <BarChart3 className="h-4 w-4" />,
    page: <Layout><FillMap /></Layout>,
  },
  {
    title: "逐级上报",
    to: "/escalation",
    icon: <BarChart3 className="h-4 w-4" />,
    page: <Layout><EscalationManagement /></Layout>,
  },
  {
    title: "日志审计",
    to: "/audit-log",
    icon: <ScrollText className="h-4 w-4" />,
    page: <Layout><AuditLog /></Layout>,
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
