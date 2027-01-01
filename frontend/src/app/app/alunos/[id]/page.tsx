import { Activity, ClipboardList, Receipt, Ruler } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssessmentsManager } from "@/features/assessment/components/AssessmentsManager";
import type { FullAssessment } from "@/features/assessment/types/assessmentTypes";
import { getAssessmentDrafts, getAssessmentOptions, getAssessments } from "@/features/assessment/server/assessmentServer";
import { MonthlyFeeSummary } from "@/features/monthly-fee/components/MonthlyFeeSummary";
import { MonthlyFeesManager } from "@/features/monthly-fee/components/MonthlyFeesManager";
import { getMonthlyFeeOptions, getMonthlyFees } from "@/features/monthly-fee/server/monthlyFeeServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { StudentHealth } from "@/features/student/components/StudentHealth";
import { EmergencyContact } from "@/features/student/components/EmergencyContact";
import { StudentAttendance } from "@/features/student/components/StudentAttendance";
import { StudentEvolution } from "@/features/student/components/StudentEvolution";
import { StudentProfileHeader } from "@/features/student/components/StudentProfileHeader";
import { StudentSituation } from "@/features/student/components/StudentSituation";
import type { CheckIn, Student } from "@/features/student/types/studentTypes";
import { assessmentMeasures, feeSituation, measureSeries, sheetSituation } from "@/features/student/utils/studentInsights";
import { StudentActivityLog } from "@/features/training-sheet/components/StudentActivityLog";
import { TrainingSheetSummary } from "@/features/training-sheet/components/TrainingSheetSummary";
import { TrainingSheetsManager } from "@/features/training-sheet/components/TrainingSheetsManager";
import { getTrainingSheetDrafts, getTrainingSheetOptions, getTrainingSheets } from "@/features/training-sheet/server/trainingSheetServer";
import type { FullTrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { sheetSummaries } from "@/features/training-sheet/utils/sheetDetail";
import { workoutSessions, type WorkoutLog } from "@/features/training-sheet/utils/workoutSessions";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";

export const metadata = { title: "Perfil do aluno" };

async function loadStudent(id: string): Promise<Student> {
  try {
    return await apiServer<Student>(`students/${Number(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

async function StudentProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();

  if (!can(permissions, "students.view") || !/^\d+$/.test(id)) redirect("/app/alunos");

  const student = await loadStudent(id);
  const showSheets = can(permissions, "training-sheets.view");
  const showFees = can(permissions, "monthly-fees.view");
  const showAssessments = can(permissions, "assessments.view");

  const [sheetLookups, sheets, sheetDrafts, feeLookups, fees, assessmentLookups, assessments, assessmentDrafts] = await Promise.all([
    showSheets ? getTrainingSheetOptions() : null,
    showSheets ? getTrainingSheets({ search: "", students: [] }) : [],
    showSheets ? getTrainingSheetDrafts() : [],
    showFees ? getMonthlyFeeOptions() : null,
    showFees ? getMonthlyFees({ search: "", students: [] }) : [],
    showAssessments ? getAssessmentOptions() : null,
    showAssessments ? getAssessments({ search: "", students: [] }) : [],
    showAssessments ? getAssessmentDrafts() : [],
  ]);

  const ofStudent = <T extends { studentId: number }>(records: T[]) => records.filter((record) => record.studentId === student.id);
  const studentSheets = ofStudent(sheets);
  const studentFees = ofStudent(fees);
  const studentAssessments = ofStudent(assessments);
  await connection();
  const today = brazilTodayIso(new Date());
  const fee = showFees ? feeSituation(studentFees, today) : null;
  const [fullAssessments, fullSheets] = await Promise.all([
    Promise.all(studentAssessments.map((assessment) => apiServer<FullAssessment>(`assessments/${assessment.id}/full`))),
    Promise.all(studentSheets.map((sheet) => apiServer<FullTrainingSheet>(`training-sheets/${sheet.id}/full`))),
  ]);
  const series = measureSeries(fullAssessments, assessmentLookups?.measurementTypes ?? []);
  const health = can(permissions, "student-health.view") ? await apiServer<{ restrictions: string | null }>(`students/${student.id}/health`) : null;
  const checkIns = can(permissions, "check-ins.view") ? await apiServer<CheckIn[]>(`check-ins?studentId=${student.id}`) : null;
  const sessions = showSheets ? workoutSessions(await apiServer<WorkoutLog[]>(`training-sheets/activity?studentId=${student.id}`)) : [];
  const firstTab = showSheets ? "fichas" : showFees ? "mensalidades" : "avaliacoes";

  return (
    <>
      <StudentProfileHeader student={student} canUpdate={can(permissions, "students.update")} canChat={student.isActive && can(permissions, "chat.view")} today={today} isLate={fee?.tone === "critical"} />

      {checkIns && <StudentAttendance studentId={student.id} checkIns={checkIns} today={today} canCreate={student.isActive && can(permissions, "check-ins.create")} canDelete={can(permissions, "check-ins.delete")} />}

      <EmergencyContact name={student.emergencyContactName} phone={student.emergencyContactPhone} />

      {health && (
        <div data-tour="student-health">
          <StudentHealth studentId={student.id} restrictions={health.restrictions} canUpdate={can(permissions, "student-health.update")} />
        </div>
      )}

      <StudentSituation fee={fee} sheet={showSheets ? sheetSituation(studentSheets, today) : null} />

      {(showSheets || showFees || showAssessments) && (
        <Tabs defaultValue={firstTab} className="gap-4" data-tour="student-tabs">
          <TabsList variant="line" className="w-full justify-start gap-0 rounded-none sm:gap-2 border-b group-data-horizontal/tabs:h-12">
            {showSheets && <TabsTrigger className="flex-1 px-1 text-sm max-sm:[&_svg]:hidden sm:flex-none sm:px-4 sm:text-base" value="fichas"><ClipboardList />Fichas ({studentSheets.length})</TabsTrigger>}
            {showFees && <TabsTrigger className="flex-1 px-1 text-sm max-sm:[&_svg]:hidden sm:flex-none sm:px-4 sm:text-base" value="mensalidades"><Receipt />Mensalidades ({studentFees.length})</TabsTrigger>}
            {showAssessments && <TabsTrigger className="flex-1 px-1 text-sm max-sm:[&_svg]:hidden sm:flex-none sm:px-4 sm:text-base" value="avaliacoes"><Ruler />Avaliações ({studentAssessments.length})</TabsTrigger>}
            {showSheets && <TabsTrigger className="flex-1 px-1 text-sm max-sm:[&_svg]:hidden sm:flex-none sm:px-4 sm:text-base" value="atividades"><Activity />Atividades ({sessions.length})</TabsTrigger>}
          </TabsList>

          {sheetLookups && (
            <TabsContent value="fichas" className="flex flex-col gap-6">
              <TrainingSheetSummary sheets={fullSheets} today={today} />
              <TrainingSheetsManager sheets={studentSheets} drafts={sheetDrafts} lookups={sheetLookups} defaultStudentId={student.id} summaries={sheetSummaries(fullSheets, sheetLookups.trainingDivisions, today)} canCreate={can(permissions, "training-sheets.create")} canUpdate={can(permissions, "training-sheets.update")} canDelete={can(permissions, "training-sheets.delete")} />
            </TabsContent>
          )}
          {feeLookups && (
            <TabsContent value="mensalidades" className="flex flex-col gap-6">
              <MonthlyFeeSummary fees={studentFees} today={today} />
              <MonthlyFeesManager fees={studentFees} lookups={feeLookups} defaultStudentId={student.id} canCreate={can(permissions, "monthly-fees.create")} canUpdate={can(permissions, "monthly-fees.update")} canDelete={can(permissions, "monthly-fees.delete")} />
            </TabsContent>
          )}
          {showSheets && (
            <TabsContent value="atividades">
              <StudentActivityLog sessions={sessions} />
            </TabsContent>
          )}
          {assessmentLookups && (
            <TabsContent value="avaliacoes" className="flex flex-col gap-6">
              <StudentEvolution series={series} />
              <AssessmentsManager assessments={studentAssessments} drafts={assessmentDrafts} lookups={assessmentLookups} defaultStudentId={student.id} measures={assessmentMeasures(fullAssessments, assessmentLookups.measurementTypes)} canCreate={can(permissions, "assessments.create")} canUpdate={can(permissions, "assessments.update")} canDelete={can(permissions, "assessments.delete")} />
            </TabsContent>
          )}
        </Tabs>
      )}
    </>
  );
}

export default function StudentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <StudentProfile params={params} />
    </Suspense>
  );
}
