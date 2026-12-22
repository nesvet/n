/* eslint-disable unicorn/prevent-abbreviations */


import { describe, expect, test } from "bun:test";
import { inspect } from "node:util";
import { Err } from "../src/Err";


const cause = new Error("connect ECONNREFUSED");

/** What a transport takes from an error to send it: the message and the own enumerable fields */
const serialize = (error: Err): Record<string, unknown> => ({ ...error, message: error.message });


describe("Err", () => {
	test("takes a message, a tag, and a payload", () => {
		const error = new Err("No such user", "nouser", { userId: 7 });
		
		expect(error).toBeInstanceOf(Error);
		expect(error).toMatchObject({ message: "No such user", tag: "nouser", userId: 7 });
		
	});
	
	test("takes a message and a payload", () => {
		expect(new Err("No such user", { userId: 7 })).toMatchObject({ message: "No such user", tag: null, userId: 7 });
		
	});
	
	test("takes a payload with a message and a tag in it", () => {
		expect(new Err({ message: "No such user", tag: "nouser", userId: 7 })).toMatchObject({ message: "No such user", tag: "nouser", userId: 7 });
		
	});
	
	test("has no cause when none is given", () => {
		expect("cause" in new Err("Failed", "failed", { userId: 7 })).toBe(false);
		expect("cause" in new Err("Failed")).toBe(false);
		
	});
	
	test("leaves the payload object as it was", () => {
		const payload = Object.freeze({ message: "Failed", tag: "failed", cause, userId: 7 });
		
		expect(new Err(payload)).toMatchObject({ message: "Failed", tag: "failed", userId: 7 });
		expect(payload).toEqual({ message: "Failed", tag: "failed", cause, userId: 7 });
		
	});
	
	for (const [ form, error ] of [
		[ "message, tag, payload", () => new Err("Failed", "failed", { cause, userId: 7 }) ],
		[ "message, payload", () => new Err("Failed", { cause, tag: "failed", userId: 7 }) ],
		[ "payload", () => new Err({ message: "Failed", tag: "failed", cause, userId: 7 }) ]
	] as const)
		test(`keeps the cause for the log and off the wire: ${form}`, () => {
			expect(error().cause).toBe(cause);
			expect(Object.keys(error())).not.toContain("cause");
			expect(serialize(error())).toEqual({ name: "Err-or", message: "Failed", tag: "failed", userId: 7 });
			expect(inspect(error())).toContain("connect ECONNREFUSED");
			
		});
	
	test("keeps a falsy cause, as `Error` does", () => {
		const error = new Err("Failed", "failed", { cause: null });
		
		expect(Object.getOwnPropertyDescriptor(error, "cause")).toEqual(Object.getOwnPropertyDescriptor(new Error("Failed", { cause: null }), "cause"));
		
	});
	
});
