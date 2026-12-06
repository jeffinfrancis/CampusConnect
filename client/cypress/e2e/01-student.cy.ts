// cypress/e2e/01-student.cy.ts
// Replaces campusconnect.cy.ts and 01b-event-details.cy.ts. Runs first.
import { loginViaUi, loginAs } from "../support/auth";

// For demo recordings only. Set DEMO_SPEED to 0 for fast test runs.
const DEMO_SPEED = 1;
const pause = (ms = 2500) => cy.wait(ms * DEMO_SPEED);

const CARD = '[data-testid="browse-event-card"]';

// Cancelled registrations stay in the list with a "cancelled" badge, so tests
// that need a live registration target the ones with the active badge.
const ACTIVE_REGISTRATION = '[data-testid="registration-item"]:has(.status-active)';

describe("Student", () => {
  // Shared between the register and cancel tests so cancel removes
  // exactly the registration that was just created.
  let registeredTitle = "";

  it("logs in as a student", () => {
    cy.clearLocalStorage();
    loginViaUi("student");
    pause(3000);
    cy.screenshot("student-dashboard");
  });

  describe("when logged in", () => {
    beforeEach(() => {
      loginAs("student");
    });

    // ---------- Browse events ----------

    it("shows events on the browse page", () => {
      cy.visit("/student/events");
      cy.contains("h1", "Browse Events").should("be.visible");
      cy.get(CARD, { timeout: 10000 }).should("have.length.greaterThan", 0);
      pause(4000);
      cy.screenshot("student-browse-events");
    });

    it("searches events by title", () => {
      cy.visit("/student/events");
      cy.get(CARD, { timeout: 10000 }).should("have.length.greaterThan", 0);

      cy.get(CARD)
        .first()
        .find("h3")
        .invoke("text")
        .then((title) => {
          pause();
          cy.get(".browse-filters input").type(title.trim(), { delay: 100 });
          pause(2500);
          cy.contains(CARD, title.trim()).should("be.visible");
          cy.get(".browse-results-info").should("contain", "found");
          cy.screenshot("student-search-results");
        });
    });

    it("shows an empty state when nothing matches", () => {
      cy.visit("/student/events");
      cy.get(CARD, { timeout: 10000 }).should("have.length.greaterThan", 0);

      cy.get(".browse-filters input").type("zzzqqqxxx", { delay: 100 });
      pause(2000);
      cy.get(".browse-empty").should("contain", "No events found");
      cy.get(".browse-results-info").should("contain", "0 events found");
      pause(3000);
      cy.screenshot("student-no-results");
    });

    it("filters events by category", () => {
      cy.visit("/student/events");
      cy.get(CARD, { timeout: 10000 }).should("have.length.greaterThan", 0);

      cy.get(CARD)
        .first()
        .find(".browse-category")
        .invoke("text")
        .then((category) => {
          const selected = category.trim();
          pause();
          cy.get(".browse-filters select").select(selected);
          pause(2500);

          cy.get(CARD).should("have.length.greaterThan", 0);
          cy.get(`${CARD} .browse-category`).each(($label) => {
            expect($label.text().trim()).to.equal(selected);
          });
          cy.screenshot("student-filter-category");
        });
    });

    // ---------- Event details ----------

    it("opens the event details page from a browse card", () => {
      cy.visit("/student/events");
      cy.get(CARD, { timeout: 10000 }).first().as("firstCard");

      cy.get("@firstCard")
        .find("h3")
        .invoke("text")
        .then((titleText) => {
          const title = titleText.trim();

          cy.get("@firstCard")
            .find(".event-capacity-info span")
            .first()
            .invoke("text")
            .then((capacityText) => {
              const capacity = capacityText.replace(/\D/g, "");
              pause();

              cy.get("@firstCard")
                .contains("a", "View Details & Register")
                .click();
              cy.url().should("match", /\/events\/.+/);

              cy.contains("h1", title, { timeout: 10000 }).should("be.visible");
              cy.contains("h2", "About This Event").should("be.visible");
              cy.contains("h2", "Seat Availability").should("be.visible");
              cy.contains("small", "Total Capacity")
                .parent()
                .should("contain", capacity);
              cy.get(".availability-caption").should(
                "contain",
                `of ${capacity} seats filled`
              );
              pause(4000);
              cy.screenshot("student-event-details");

              // Students go back to their own events page
              cy.contains("a", "Back to Events")
                .should("have.attr", "href", "/student/events")
                .click();
              cy.url().should("include", "/student/events");
            });
        });
    });

    // ---------- Registration ----------

    it("registers for an event from its details page", () => {
      cy.visit("/student/events");
      cy.get(CARD, { timeout: 10000 }).first().as("firstCard");

      cy.get("@firstCard")
        .find("h3")
        .invoke("text")
        .then((titleText) => {
          registeredTitle = titleText.trim();
          pause();

          cy.get("@firstCard").contains("a", "View Details & Register").click();
          cy.get(".event-registration-action", { timeout: 10000 }).should(
            "be.visible"
          );
          pause(2500);
          cy.screenshot("student-before-registration");

          // The student may already be registered from an earlier run
          cy.get("body").then(($body) => {
            if ($body.find(".event-registration-action button.event-action-button").length) {
              cy.contains("button", /Register Now|Join Waitlist/).click();
              pause(1500);
            }
          });

          cy.get(".registration-confirmed, .registration-waitlisted", {
            timeout: 10000,
          }).should("be.visible");
          pause(3500);
          cy.screenshot("student-registered");

          cy.contains("a", "View My Registrations").click();
          cy.url().should("include", "/student/registrations");
        });
    });

    it("shows the registration in My Registrations", () => {
      cy.visit("/student/registrations");
      cy.url().should("include", "/student/registrations");
      cy.contains("h2", "My Registrations").should("be.visible");
      cy.get(ACTIVE_REGISTRATION, { timeout: 10000 }).should(
        "have.length.greaterThan",
        0
      );
      cy.get(".registration-count").should("contain", "Active");
      if (registeredTitle) {
        cy.contains(ACTIVE_REGISTRATION, registeredTitle).should("be.visible");
      }
      pause(4000);
      cy.screenshot("my-registrations");
    });

    it("cancels the registration", () => {
      cy.visit("/student/registrations");

      // Falls back to the first active registration if this test runs on its own
      const item = () =>
        registeredTitle
          ? cy.contains(ACTIVE_REGISTRATION, registeredTitle, { timeout: 10000 })
          : cy.get(ACTIVE_REGISTRATION, { timeout: 10000 }).first();

      item().scrollIntoView();
      pause(3000);
      cy.screenshot("student-before-cancel");

      // Cypress accepts window.confirm() automatically; this checks its text
      cy.on("window:confirm", (text) => {
        expect(text).to.contain("cancel this registration");
      });
      item().contains("button", "Cancel Registration").click();

      cy.get(".success-message", { timeout: 10000 }).should("be.visible");
      if (registeredTitle) {
        // The card stays in the list but is no longer active
        cy.contains(ACTIVE_REGISTRATION, registeredTitle).should("not.exist");
      }
      pause(3500);
      cy.screenshot("student-after-cancel");

      // Verify end to end: the student can register for the event again
      if (registeredTitle) {
        cy.visit("/student/events");
        cy.contains(CARD, registeredTitle, { timeout: 10000 })
          .contains("a", "View Details & Register")
          .click();
        cy.contains("button", /Register Now|Join Waitlist/, {
          timeout: 10000,
        }).should("be.visible");
        pause(3000);
        cy.screenshot("student-register-available-again");
      }
    });
  });

  // ---------- Public event page ----------

  describe("when logged out", () => {
    it("asks the visitor to log in before registering", () => {
      loginAs("student");
      cy.visit("/student/events");

      // Read the event's details link while still logged in
      cy.get(`${CARD} .browse-view-btn`, { timeout: 10000 })
        .first()
        .invoke("attr", "href")
        .then((href) => {
          cy.clearLocalStorage();
          cy.visit(href as string);

          cy.get(".event-details-card", { timeout: 10000 }).should("be.visible");
          cy.contains("a", "Back to Events").should("have.attr", "href", "/");
          pause(3000);
          cy.screenshot("event-details-logged-out");

          cy.contains("button", "Login to Register").click();
          cy.url().should("include", "/login");
          pause(3000);
        });
    });
  });
});