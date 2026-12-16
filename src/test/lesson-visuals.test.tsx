import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LessonVisuals, ultrasonicEchoMicroseconds } from "@/components/lesson/LessonVisuals";

describe("interactive lesson visuals", () => {
  it("estimates a round-trip HC-SR04 teaching echo time and clamps unsafe values", () => {
    expect(ultrasonicEchoMicroseconds(100)).toBe(5800);
    expect(ultrasonicEchoMicroseconds(2)).toBe(116);
    expect(ultrasonicEchoMicroseconds(500)).toBe(23200);
  });

  it("shows recognizable Uno components in the board lesson", () => {
    render(<LessonVisuals lessonId="m3-uno-board" />);

    expect(screen.getByRole("heading", { name: "Get to know the Uno R3" })).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /USB-B socket, barrel power jack/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("ATMEGA328P")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Photograph of an Arduino Uno R3 board/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "CC BY 2.0" })).toHaveAttribute(
      "href",
      "https://creativecommons.org/licenses/by/2.0/",
    );
  });

  it("labels the breadboard's connected strips and split rails", () => {
    render(<LessonVisuals lessonId="m2-breadboard" />);

    expect(screen.getByRole("img", { name: /red and blue power rails/ })).toBeInTheDocument();
    expect(screen.getByText(/groups of five holes connect/)).toBeInTheDocument();
    expect(screen.getByText(/rail continuity vary by breadboard/)).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Photograph of a small solderless breadboard/ }),
    ).toBeInTheDocument();
  });

  it("shows an LED device and block diagram and demonstrates reversed polarity", () => {
    render(<LessonVisuals lessonId="m2-led-diode" />);

    expect(screen.getByRole("img", { name: /LED device drawing/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /LED block diagram/ })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("LED on");

    fireEvent.click(screen.getByRole("checkbox", { name: "Reverse the LED" }));
    expect(screen.getByRole("status")).toHaveTextContent("reversed diode blocks current");
  });

  it("shows transistor and capacitor device/block visuals with interactive teaching models", () => {
    render(<LessonVisuals lessonId="m2-capacitor-transistor-safety" />);

    expect(screen.getByRole("img", { name: /NPN transistor device drawing/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /NPN transistor controlling a separately powered/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Polarized electrolytic capacitor device drawing/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /RC block diagram/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "Apply a HIGH control signal" }));
    expect(screen.getAllByRole("status")[0]).toHaveTextContent("load path is closed");

    fireEvent.change(screen.getByRole("slider", { name: "Elapsed time in RC time constants" }), {
      target: { value: "2" },
    });
    expect(screen.getAllByRole("status")[1]).toHaveTextContent("4.32 V");

    fireEvent.click(screen.getByRole("button", { name: "Switch to discharging" }));
    expect(screen.getAllByRole("status")[1]).toHaveTextContent("4.32 V");
    fireEvent.change(screen.getByRole("slider", { name: "Elapsed time in RC time constants" }), {
      target: { value: "1" },
    });
    expect(screen.getAllByRole("status")[1]).toHaveTextContent("1.59 V");
  });

  it("interactively models actuator controls and separate power paths", () => {
    render(<LessonVisuals lessonId="m7-relay-servo-motors" />);

    fireEvent.change(screen.getByRole("slider", { name: "Servo position in degrees" }), {
      target: { value: "135" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("Servo: 135°");

    fireEvent.click(screen.getByRole("button", { name: "Close relay model" }));
    expect(screen.getByRole("status")).toHaveTextContent("relay: load path closed");

    fireEvent.change(screen.getByRole("slider", { name: "Motor driver PWM percentage" }), {
      target: { value: "60" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("motor driver: 60% PWM");
    fireEvent.click(screen.getByRole("button", { name: "Start pump model" }));
    expect(screen.getByRole("status")).toHaveTextContent("water pump: flowing");
    expect(screen.getByRole("img", { name: /water flow moving/ })).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Relay block diagram.*separate low-voltage load circuit/ }),
    ).toBeInTheDocument();
  });

  it("updates the LCD teaching display text, connection diagram, and backlight", () => {
    render(<LessonVisuals lessonId="m7-lcd-oled" />);

    fireEvent.change(screen.getByRole("textbox", { name: "Row 1" }), {
      target: { value: "Sensor: 24 C" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Connection style" }), {
      target: { value: "Parallel" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: "Backlight on" }));

    expect(screen.getByRole("img", { name: /LCD, backlight off/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /six parallel data and control wires/ })).toBeInTheDocument();
    expect(screen.getByText("Parallel connection · a block diagram, not a pinout")).toBeInTheDocument();
  });

  it("steps the traffic light lesson through its planned states", () => {
    render(<LessonVisuals lessonId="m10-project-traffic-light" />);

    fireEvent.click(screen.getByRole("button", { name: "Next state" }));
    expect(screen.getByRole("status")).toHaveTextContent("Current state: Green");
    fireEvent.click(screen.getByRole("button", { name: "Next state" }));
    expect(screen.getByRole("status")).toHaveTextContent("Current state: Yellow");
    fireEvent.click(screen.getByRole("button", { name: "Reset to red" }));
    expect(screen.getByRole("status")).toHaveTextContent("Current state: Red");
  });

  it("identifies the real sensor photo as the rear PCB and credits its source", () => {
    render(<LessonVisuals lessonId="m6-distance-motion" />);

    expect(
      screen.getByRole("img", { name: /rear circuit-board side of an HC-SR04/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/photograph shows the module's rear circuit board/),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "CC BY-SA 4.0" })).toHaveAttribute(
      "href",
      "https://creativecommons.org/licenses/by-sa/4.0/",
    );
  });
});
