import { log , ud } from "../prime.js" ;
import { Life } from "./life.js" ;
import { State } from "./state.js" ;
import { Renn } from "./renn.js" ;


export type ease < T > =
(
	T extends ( infer E ) [] ? Row < E > :
	T extends object ? Branch < T > :
	T extends ( false | true ) ? State < boolean > :
	State < T >
) ;


export function ease < T > ( iv : T , com ? : Life ) : ease < T >
{
	if ( iv instanceof Array )  return new Row ( com , iv ) as any ;
	if ( iv instanceof Object ) return branch.create ( com , iv ) as any ;
	return ( new State.Entity ( com , iv ) ) as any ;
}


/* Row */

export class Row < E >  extends State < E [] >
{
	constructor ( com : Life | ud , iv : E [] = [] )
	{
		super ( com ) ;
		this.#_renn = new Renn ( iv.map ( iv => ease ( iv ) ) , this ) ;

		// log ( `[Row] ctor ${ this.#_renn.els.map ( e => e?.$ ) }` ) ;
	}

	public get $ () : E []
	{
		return this.#_renn.els.map ( e => e.$ )  as E [] ;
	}

	public set $ ( new_v : E [] )
	{}

	public get renn () : Renn < ease < E > > { return this.#_renn ; }

	public at ( pos : number ) : ease < E > | ud { return this.renn.at ( pos ) ?.target }

	public add ( new_v : E , pos ? : number ) : void
	{
		const e = ease ( new_v , ud ) ;
		Life.set_com ( e , this.renn.add ( e , pos ) ) ;
	}

	public clear () : void
	{
		this.#_renn.clear () ;
	}

	public get length () : State.r.num {  return this.renn.length ; }

	#_renn : Renn < ease < E > > ;
}



/* Branch */

export type Branch < T > = State < T > &
{
	[ prop in keyof T ] : ease < T [ prop ] >
} ;

namespace branch
{
	export class Entity < T extends object >  extends State < T >
	{
		constructor ( com : Life | ud , iv : T )
		{
			super ( com ) ;
			make_fields ( this , iv ) ;

		//	log ( `[Branch] ctor ${ Object.keys ( iv ) }` ) ;
		}

		public get $ () : T
		{
			return {} as T ;
		}

		public set $ ( new_v : T )
		{}

		tag = "Branch.Entity" ;
	}

	export function create < T extends object > ( com : Life | ud , iv : T ) : Branch < T >
	{
		return new Entity ( com , iv ) as Branch < T > ;
	}

	const make_fields = < T extends object > ( ent : Entity < any > , iv : T ) : void =>
	{
		for ( const [ name , value ] of Object.entries ( iv ) )
		{
			( ent as any ) [ name ] = ease ( value , ent ) ;
		}
	}
}




