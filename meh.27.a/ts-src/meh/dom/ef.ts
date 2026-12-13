import * as dd from "./dd.js" ;
import { State } from "../model/index.js" ;
import { Element } from "./node.js" ;
const log = console.log ;
type ua < t > = ( t | undefined ) ;

type flex_args < el extends dd.target > =
(
	first ? : dd.elspec < el > | dd.part ,
	... remain : dd.parts

) => Element < el > ;

const create_factory = < el extends dd.target >
(
	ns : string ,
	type : string

) : flex_args < el > =>
( first ? , ... remain ) =>
{
	if
	(
		first instanceof Element ||
		first instanceof dd.PartSlot
	)
	{
		return new Element ( { ns , type , parts : [ first , ... remain ] } ) ;
	}

	if ( typeof first == "object" )
	{
		if ( first instanceof State )
		{
			return new Element ( { ns , type , parts : [ first , ... remain ] } ) ;
		}

		return new Element ( { ns , type , spec : first , parts : remain } ) ;
	}

	if ( first !== undefined )
	{
		return new Element ( { ns , type , parts : [ first , ... remain ] } ) ;
	}

	return new Element ( { ns , type } ) ;

}



class Handler < T extends object > implements ProxyHandler < T >
{
	constructor ( private ns : string )
	{}

	public get ( target : T, type : string )
	{
		let fac = this.fac_map.get ( type ) ;

		if ( ! fac )
		{
			fac = create_factory ( this.ns , type ) ;
			this.fac_map.set ( type , fac ) ;
		}

		return fac ;
	}

	private fac_map = new Map < string , flex_args < any > > ;
}

type ElementFactory < class_map extends { [ key : string ] : any } > =
{
	[ e in keyof class_map ] : flex_args < class_map [ e ] > ;
};

export const ef = new Proxy
(
	{} as ElementFactory < HTMLElementTagNameMap >,
	new Handler( "" )
);

export const sf = new Proxy
(
	{} as ElementFactory < SVGElementTagNameMap >,
	new Handler( "http://www.w3.org/2000/svg" )
);

export const mf = new Proxy
(
	{} as ElementFactory < MathMLElementTagNameMap >,
	new Handler( "" )
);
