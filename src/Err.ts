/* eslint-disable unicorn/prevent-abbreviations, unicorn/custom-error-definition */


type Payload = Record<string, unknown> & {
	
	/** Goes to `Error`: loggers print it, serialization of the own enumerable fields leaves it out */
	cause?: unknown;
};

type PayloadWithMessage = Payload & {
	message: string;
};


export class Err extends Error {
	constructor(payload: PayloadWithMessage);
	constructor(message: string, tag: string | null, payload?: Payload);
	constructor(message: string, payload?: Payload);
	constructor(message: PayloadWithMessage | string, tag: Payload | string | null = null, payload?: Payload) {
		if (typeof message == "object") {
			({ message, ...payload } = message);
			tag = null;
		} else if (tag && typeof tag == "object") {
			payload = tag;
			tag = null;
		}
		
		const { cause, ...fields } = payload ?? {};
		
		super(message, payload && "cause" in payload ? { cause } : undefined);
		
		this.tag = tag;
		
		Object.assign(this, fields);
		
	}
	
	name = "Err-or";
	
	tag: string | null;
	
}
