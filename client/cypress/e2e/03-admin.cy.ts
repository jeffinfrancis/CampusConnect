// cypress/e2e/admin.cy.ts
// Rename to 03-admin.cy.ts so it runs after the student and organizer specs.
import { loginViaUi, loginAs } from "../support/auth";

// For demo recordings only. Increase DEMO_SPEED to slow everything down further.
const DEMO_SPEED = 1;
const pause = (ms = 2500) => cy.wait(ms * DEMO_SPEED);

describe("Admin", () => {
  it("logs in as an admin", () => {
    cy.clearLocalStorage();
    pause(1500);
    loginViaUi("admin");
    pause(4000); // let the dashboard stay on screen
    cy.screenshot("admin-dashboard");
  });

  describe("when logged in", () => {
    beforeEach(() => {
      loginAs("admin");
    });

    // ---------- Pending events ----------

    it("shows the pending events page", () => {
      cy.visit("/admin/events/pending");
      cy.contains("h1", "Event Approval Management").should("be.visible");
      cy.get(".pending-overview").should("be.visible");
      pause(4000);
      cy.screenshot("admin-pending-events");
    });

    it("approves the event created by the organizer", () => {
      cy.visit("/admin/events/pending");
      pause();

      // Cypress accepts confirm() dialogs automatically; this only checks the text.
      cy.on("window:confirm", (text) => {
        expect(text).to.contain("Are you sure you want to approve");
      });

      cy.contains(".pending-event-card", "Cypress Test Event", { timeout: 10000 })
        .as("pendingCard")
        .should("be.visible")
        .scrollIntoView();
      pause(3500);
      cy.screenshot("admin-before-approval");

      cy.get("@pendingCard").find(".pending-approve-btn").click();
      pause(1500);

      cy.get(".pending-alert.success", { timeout: 10000 }).should("be.visible");
      cy.contains(".pending-event-card", "Cypress Test Event").should("not.exist");
      pause(4000);
      cy.screenshot("admin-event-approved");
    });

    // ---------- Manage events ----------

    it("lists all events", () => {
      cy.visit("/admin/events");
      cy.contains("h1", "Manage All Events").should("be.visible");
      cy.get('[data-testid="admin-event-item"]', { timeout: 10000 }).should(
        "have.length.greaterThan",
        0
      );
      pause(4000);
      cy.screenshot("admin-manage-events");
    });

    it("filters events by status", () => {
      cy.visit("/admin/events");
      cy.get('[data-testid="admin-event-item"]', { timeout: 10000 }).should(
        "have.length.greaterThan",
        0
      );
      pause();

      cy.get('select[aria-label="Filter events by status"]').select("approved");
      pause(3000);

      cy.get(".manage-events-table .manage-status-badge").each(($badge) => {
        expect($badge.text().trim()).to.equal("approved");
      });
      pause(2000);
      cy.screenshot("admin-filter-approved");
    });

    it("searches events by title", () => {
      cy.visit("/admin/events");
      cy.get('[data-testid="admin-event-item"]', { timeout: 10000 }).should(
        "have.length.greaterThan",
        0
      );
      pause();

      cy.get(".manage-search input").type("Cypress Test Event", { delay: 150 });
      pause(3000);

      cy.get('[data-testid="admin-event-item"]')
        .should("have.length.greaterThan", 0)
        .each(($item) => {
          expect($item.text()).to.contain("Cypress Test Event");
        });
      pause(2000);
      cy.screenshot("admin-search-results");
    });

    it("opens and closes the event details dialog", () => {
      cy.visit("/admin/events");
      pause();

      cy.contains("tr", "Cypress Test Event", { timeout: 10000 })
        .find(".manage-view-btn")
        .click();

      cy.get('[role="dialog"]')
        .should("be.visible")
        .and("contain", "Cypress Test Event");
      pause(4500); // time to read the details
      cy.screenshot("admin-event-details");

      cy.get('[aria-label="Close event details"]').click();
      cy.get('[role="dialog"]').should("not.exist");
      pause(2000);
    });

    // ---------- Cleanup ----------

    it("deletes the Cypress test event", () => {
      cy.visit("/admin/events");
      pause();

      cy.contains("tr", "Cypress Test Event", { timeout: 10000 }).scrollIntoView();
      pause(2500);

      cy.contains("tr", "Cypress Test Event")
        .find(".manage-delete-btn")
        .click(); // confirm() is accepted automatically

      cy.get(".manage-alert.success", { timeout: 10000 }).should("be.visible");
      pause(4000);
      cy.screenshot("admin-event-deleted");
    });
  });
});