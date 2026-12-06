// cypress/e2e/organizer.cy.ts
import { loginViaUi, loginAs } from "../support/auth";

const pause = (ms = 1500) => cy.wait(ms); // demo recordings only

describe("Organizer", () => {
  it("logs in as an organizer", () => {
    cy.clearLocalStorage();
    loginViaUi("organizer");
    pause(2000);
    cy.screenshot("organizer-dashboard");
  });

  describe("when logged in", () => {
    beforeEach(() => loginAs("organizer"));

    it("shows my events", () => {
      cy.visit("/organizer/events");
      cy.url().should("include", "/organizer/events");
      cy.get('[data-testid="organizer-event-item"]', { timeout: 10000 })
        .should("have.length.greaterThan", 0);
      pause(3000);
      cy.screenshot("organizer-my-events");
    });

    it("creates a new event", () => {
  const title = `Cypress Test Event ${Date.now()}`;

  cy.visit("/organizer/events/create");
  cy.url().should("include", "/organizer/events/create");
  pause();

  cy.get("#title").type(title, { delay: 60 });
  cy.get("#description").type(
    "Created by an automated Cypress test to verify the event creation flow.",
    { delay: 20 }
  );
  cy.get("#category").select("Workshop");
  cy.get("#eventDate").type("2030-09-08T14:00");
  cy.get("#capacity").clear().type("100");
  cy.get("#venue").type("Student Centre, Room 204", { delay: 60 });
  pause();

  cy.screenshot("organizer-create-event-form");

  cy.get(".submit-event-button").click();

  cy.get(".success-alert", { timeout: 10000 })
    .should("be.visible")
    .and("contain", "awaiting admin approval");

  pause(3000);
  cy.screenshot("organizer-event-created");
});
  });
});