import { ud } from "../prime.js" ;
import { Life , State , Renn, Row } from "../model/index.js" ;
import { Element } from "./node.js" ;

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
	attrs ? : attrs < el > ;
	passive ? : actions ;
	active ? : actions ;
}

export type style =
{
	[
		name in keyof CSSStyleDeclaration
	] ?

	: CSSStyleDeclaration [ name ] | State < CSSStyleDeclaration [ name ] > ;
};

export type attrs < E extends target > =
{
	[
		name in keyof E  as
			E [ name ] extends ( number | string | boolean ) ? name : never
	] ? : E [ name ] | ud ;
};

export type attr = string | number | boolean | ud ;

export type actions =
{
	[
		name in keyof GlobalEventHandlersEventMap
	] ?
	
	: action < GlobalEventHandlersEventMap [ name ] > ;
}	

export type action < ev extends Event = any > = ( ev : ev ) => void ;


export type class_spec = string ;

export type text = string | number | State.r < string > | State.r < number > ;


/* part slot */

export const each = < E >
(
	target : Renn < E > ,
	create : ( e : E ) => Element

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
		public create : ( e : E ) => Element
	)
	{ super () ; }
}

export class KeySlot  extends PartSlot
{
}

