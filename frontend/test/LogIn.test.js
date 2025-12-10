import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import fetchMock from "jest-fetch-mock";
import "@testing-library/jest-dom";
import LogIn from "../src/pages/LogIn";
import { BACKEND_URL } from '../config.env';

const INPUT1_PLACEHOLDER = "Username";
const INPUT2_PLACEHOLDER = "Password";
const SIGNIN_BTN_TEXT = "Login";
const SIGNUP_BTN_TEXT = "Create Account";

fetchMock.enableMocks();

// Declare globally that the useNavigate function will be replaced by a Jest mock function (jest.fn()),
// then in individual tests we can have more specific mock implementation (or not) and spyOn it.
// https://stackoverflow.com/questions/74425586/get-typeerror-cannot-redefine-property-usenavigate-when-using-jest-spyon
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => jest.fn(),
}));

describe("Login tests", () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  it("Should at least have 2 input boxes and login and signin buttons", () => {
    render(
      <MemoryRouter>
        <LogIn refresh={jest.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText(INPUT1_PLACEHOLDER)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(INPUT2_PLACEHOLDER)).toBeInTheDocument();
    // There are two elements on the page with text "Login", so geByRole instead of getByText
    expect(screen.getByRole("button", { name: SIGNIN_BTN_TEXT })).toBeInTheDocument();
    // Also getByRole here to keep the same convention. Same for all others.
    expect(screen.getByRole("button", { name: SIGNUP_BTN_TEXT })).toBeInTheDocument();
  });

  it("Should navigate to signup when create account button is clicked", () => {
    const mockNavigate = jest.fn();
    jest.spyOn(require("react-router-dom"), "useNavigate").mockImplementation(() => mockNavigate);

    render(
      <MemoryRouter>
        <LogIn refresh={jest.fn()} />
      </MemoryRouter>
    );

    // Here we can getByText because only this button has this text currently
    // So change it to other idetifying method when that changes
    fireEvent.click(screen.getByText(SIGNUP_BTN_TEXT));

    expect(mockNavigate).toHaveBeenCalledWith("/create-account");
  });

  it("Login button should submit the form", async () => {
    const mockRefresh = jest.fn();

    fetchMock.mockResponseOnce(JSON.stringify({ success: true }));

    render(
      <MemoryRouter>
        <LogIn refresh={mockRefresh} />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Username"), {
      target: { value: "testuser" },
    });
    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "password" },
    });

    // There are two elements on the page with text "Login", so geByRole instead of getByText
    fireEvent.click(screen.getByRole("button", { name: SIGNIN_BTN_TEXT }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        `${BACKEND_URL}/login`,
        expect.objectContaining({
          method: "POST",
        })
      );
    });

    expect(mockRefresh).toHaveBeenCalled();
  });
});
