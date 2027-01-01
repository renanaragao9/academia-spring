import { assessmentsDoc } from "@/features/help/docs/assessments";
import { chatDoc } from "@/features/help/docs/chat";
import { communityDoc } from "@/features/help/docs/community";
import { configurationsDoc } from "@/features/help/docs/configurations";
import { exercisesDoc } from "@/features/help/docs/exercises";
import { expensesDoc } from "@/features/help/docs/expenses";
import { landingDoc } from "@/features/help/docs/landing";
import { monthlyFeesDoc } from "@/features/help/docs/monthlyFees";
import { overviewDoc } from "@/features/help/docs/overview";
import { profileDoc } from "@/features/help/docs/profile";
import { equipmentTypesDoc, expenseTypesDoc, measurementTypesDoc, muscleGroupsDoc, paymentTypesDoc, planTypesDoc, trainingDivisionsDoc } from "@/features/help/docs/registries";
import { notificationsDoc } from "@/features/help/docs/notifications";
import { reportsDoc } from "@/features/help/docs/reports";
import { rolesDoc } from "@/features/help/docs/roles";
import { sheetTemplatesDoc } from "@/features/help/docs/sheetTemplates";
import { studentProfileDoc } from "@/features/help/docs/studentProfile";
import { studentsDoc } from "@/features/help/docs/students";
import { tabletsDoc } from "@/features/help/docs/tablets";
import { trainingSheetDetailDoc } from "@/features/help/docs/trainingSheetDetail";
import { trainingSheetsDoc } from "@/features/help/docs/trainingSheets";
import { usersDoc } from "@/features/help/docs/users";
import type { HelpTopicId } from "@/features/help/utils/helpTopics";

export const HELP_DOCS: Record<HelpTopicId, string> = {
  overview: overviewDoc,
  students: studentsDoc,
  studentProfile: studentProfileDoc,
  community: communityDoc,
  chat: chatDoc,
  trainingSheets: trainingSheetsDoc,
  trainingSheetDetail: trainingSheetDetailDoc,
  sheetTemplates: sheetTemplatesDoc,
  exercises: exercisesDoc,
  muscleGroups: muscleGroupsDoc,
  equipmentTypes: equipmentTypesDoc,
  trainingDivisions: trainingDivisionsDoc,
  assessments: assessmentsDoc,
  measurementTypes: measurementTypesDoc,
  monthlyFees: monthlyFeesDoc,
  expenses: expensesDoc,
  paymentTypes: paymentTypesDoc,
  expenseTypes: expenseTypesDoc,
  planTypes: planTypesDoc,
  reports: reportsDoc,
  notifications: notificationsDoc,
  users: usersDoc,
  roles: rolesDoc,
  landing: landingDoc,
  tablets: tabletsDoc,
  configurations: configurationsDoc,
  profile: profileDoc,
};
