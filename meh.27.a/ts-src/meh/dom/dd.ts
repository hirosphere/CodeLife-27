import { ud } from "../prime.js" ;
import { Life , State , Renn , Order , Row } from "../model/index.js" ;
import { Element } from "./node.js" ;

type llr < T > = T | State.r < T > ;

export type target = HTMLElement | SVGElement | MathMLElement ;

export type parts = part [] ;
export type part = node | PartSlot ;
export type node = Element < any > | text ;

export interface element < el extends target >
{
	ns : string ;
	type : string ;
	spec ? : elspec < el > ;
	parts ? : parts ;
}

export interface elspec < el extends target >
{
	life ? : Life ;
	class ? : class_spec ;
	style ? : style ;
	props ? : props < el > ;
	attrs ? : attrs < el > ;
	passive ? : actions ;
	active ? : actions ;
}

export type style =
{
	[
		name in keyof CSSStyleDeclaration
	] ?

	: llr < CSSStyleDeclaration [ name ] > ;
};

export type attrs < el extends target > =
{
	[
		name in keyof el  as
			el [ name ] extends ( attr ) ? name : never
	
	] ? : llr < string | ud > ;
};

type attr = string | number | boolean ;

export type props < el extends target > =
{
	[
		name in keyof el  as
			el [ name ] extends ( prop ) ? name : never
	
	] ? : llr < el [ name ] > ;
};

type prop = string | number | boolean ;

type bidir_trget = HTMLTextAreaElement | HTMLInputElement ;

export type bidir < el extends target > =
{}

export type actions =
{
	[ name in keyof GlobalEventHandlersEventMap ] ?
	: action < GlobalEventHandlersEventMap [ name ] > ;
}	

export type action < ev extends Event = any > = ( ev : ev ) => void ;


export type class_spec = string ;

export type text = string | number | State.r < string > | State.r < number > ;


/* part slot */

export const each = < E >
(
	target : Renn < E > ,
	create : ( e : E , o : Order < E > ) => Element

) : EachSlot < E > => new EachSlot ( target , create ) ;

export const key = () : KeySlot => new KeySlot (  ) ;

const slot_tag = Symbol () ;

export abstract class PartSlot
{
	[ slot_tag ] = slot_tag ;
}

export class EachSlot < E >  extends PartSlot
{
	constructor
	(
		public renn : Renn < E > ,
		public create : ( e : E , o : Order < E > ) => Element
	)
	{ super () ; }
}

export class KeySlot  extends PartSlot
{
}

