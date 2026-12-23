import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  getAssignmentId,
  getAssignmentStatus,
  isPendingInvitation,
  partitionProfessionalJobs,
} from "../src/utils/invitationHelpers.js";

const rootDir = path.resolve(import.meta.dirname, "..");
const readFile = (rel) => fs.readFileSync(path.join(rootDir, rel), "utf8");

test("partitionProfessionalJobs separates pending invitations from contracted jobs", () => {
  const jobs = [
    { id: "j1", assignmentId: "a1", assignmentStatus: "invited", title: "Wire living room" },
    { id: "j2", assignment_id: "a2", assignment: { id: "a2", status: "INVITED" }, title: "Fix sink" },
    { id: "j3", assignmentId: "a3", assignmentStatus: "accepted", title: "Paint wall" },
    { id: "j4", assignmentStatus: "invited", title: "Missing assignmentId should not be actionable" },
    { id: "j5", status: "in_progress", title: "Active contract" },
  ];

  const { pendingInvitations, contractedJobs } = partitionProfessionalJobs(jobs);

  assert.equal(pendingInvitations.length, 2);
  assert.deepEqual(
    pendingInvitations.map((j) => j.id),
    ["j1", "j2"]
  );
  assert.equal(contractedJobs.length, 3);
  assert.equal(getAssignmentId(jobs[1]), "a2");
  assert.equal(getAssignmentStatus(jobs[1]), "invited");
  assert.equal(isPendingInvitation(jobs[3]), false);

  const completedAssignment = {
    status: "in_progress",
    assignment: { status: "completed" },
  };
  assert.equal(getAssignmentStatus(completedAssignment), "completed");
  const overview = readFile("src/pages/professionals/OverviewSubpage.jsx");
  assert.match(overview, /status: getAssignmentStatus\(job\) \|\| job\.status \|\| "Active"/);
  assert.match(overview, /jobsWithAssignmentStatus\.filter/);
});

test("Professional dashboard invite flow removes dead 501 getAssignmentById call and adds invite UI", () => {
  const dashboardPage = readFile("src/pages/professionals/ProfessionalDashboardPage.jsx");
  assert.equal(dashboardPage.includes("getAssignmentById"), false);

  const myJobs = readFile("src/pages/professionals/MyJobsSubpage.jsx");
  assert.equal(myJobs.includes("Pending Invitations"), true);
  assert.equal(myJobs.includes("respondToInvitation"), true);
  assert.equal(myJobs.includes("partitionProfessionalJobs"), true);

  const overview = readFile("src/pages/professionals/OverviewSubpage.jsx");
  assert.equal(overview.includes("pendingInvitationsCount"), true);
  assert.equal(overview.includes("Review Invitation"), true);

  const projectDetails = readFile("src/pages/professionals/ProjectDetailsSubpage.jsx");
  assert.equal(projectDetails.includes("confirmingDecline"), true);
  assert.equal(projectDetails.includes("Awaiting your response"), true);
});

test("Employer profile supports avatar and cover uploads, settings upload, and removes hardcoded mobile fallback", () => {
  const employerProfile = readFile("src/pages/employer/EmployerProfileSubpage.jsx");
  assert.equal(employerProfile.includes('purpose="avatar"'), true);
  assert.equal(employerProfile.includes('purpose="cover"'), true);
  assert.equal(employerProfile.includes("clearAvatar"), true);
  assert.equal(employerProfile.includes("clearCover"), true);
  assert.equal(employerProfile.includes("setUserAvatar"), true);

  const settings = readFile("src/pages/SettingsSubpage.jsx");
  assert.equal(settings.includes('purpose="avatar"'), true);
  assert.equal(settings.includes("setAvatar"), true);

  const buyerNavbar = readFile("src/layouts/buyer/BuyerNavbar.jsx");
  assert.equal(buyerNavbar.includes("/professional_avatar.png"), false);
  assert.equal(buyerNavbar.includes("user?.avatarUrl"), true);

  const authStore = readFile("src/store/authStore.js");
  assert.equal(authStore.includes("normalizeUserAvatarFields"), true);
});
