// cypress/support/auth.ts
export type Role = "student" | "organizer" | "admin";

const keys = {
  student: ["STUDENT_EMAIL", "STUDENT_PASSWORD"],
  organizer: ["ORGANIZER_EMAIL", "ORGANIZER_PASSWORD"],
  admin: ["ADMIN_EMAIL", "ADMIN_PASSWORD"],
} as const;

// For demo recordings only. Set DEMO_SPEED to 0 for fast test runs.
const DEMO_SPEED = 1;
const pause = (ms = 2000) => cy.wait(ms * DEMO_SPEED);

export const loginViaUi = (role: Role) => {
  cy.visit("/login");
  pause(2500); // show the login page

  cy.env([...keys[role]]).then((creds) => {
    const [emailKey, passwordKey] = keys[role];

    cy.get('input[type="email"]').type(creds[emailKey] as string, {
      delay: 120,
    });
    pause(1000);

    cy.get('input[type="password"]').type(creds[passwordKey] as string, {
      delay: 120,
      log: false,
    });
  });
  pause(1500); // show the filled form before submitting

  cy.get('button[type="submit"]').click();
  cy.url().should("include", `/${role}/dashboard`);
  pause(2500); // show the dashboard after login
};

export const loginAs = (role: Role) => {
  cy.session(role, () => loginViaUi(role));
};