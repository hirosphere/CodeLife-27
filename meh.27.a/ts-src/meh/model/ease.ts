import { log , ud } from "../prime.js" ;
import { Life } from "./life.js" ;
import { State } from "./state.js" ;
import { Renn } from "./renn.js" ;


export type ease < $ , T = "type" > =
(
	$ extends ( infer E ) [] ? Row < E , T > :
	$ extends object ? Branch < $ , T > :
	$ extends ( false | true ) ? State < boolean > :
	State < $ >
) ;


export function ease < $ , T = "type" > ( iv : $ , com ? : Life ) : ease < $ , T >
{
	if ( iv instanceof Array )  return new Row ( com , iv ) as any ;
	if ( iv instanceof Object ) return branch.create ( com , iv ) as any ;
	return ( new State.Entity ( com , iv ) ) as any ;
}


/* Row */

export class Row < E$ , X >  extends State < E$ [] >
{
	constructor ( com : Life | ud , iv : E$ [] = [] )
	{
		super ( com ) ;
		this.#_renn = new Renn ( iv.map ( iv => ease ( iv ) ) , this ) ;

		// log ( `[Row] ctor ${ this.#_renn.els.map ( e => e?.$ ) }` ) ;
	}

	public get $ () : E$ []
	{
		return this.#_renn.els.map ( e => e.$ )  as E$ [] ;
	}

	public set $ ( new_v : E$ [] )
	{}

	public get renn () : Renn < ease < E$ , X > > { return this.#_renn ; }

	public at ( pos : number ) : ease < E$ , X > | ud { return this.renn.at ( pos ) ?.target }

	public add ( new_v : E$ , pos ? : number ) : void
	{
		const e = ease ( new_v , ud ) ;
		Life.set_com ( e , this.renn.add ( e , pos ) ) ;
	}

	public clear () : void
	{
		this.#_renn.clear () ;
	}

	public get length () : State.r.num {  return this.renn.length ; }

	#_renn : Renn < ease < E$ , X > > ;
}



/* Branch */

export type Branch < $ , T > = State < $ > &
{
	[ prop in keyof $ ] : ease < $ [ prop ] , T >
} ;

namespace branch
{
	export class Entity < $ extends object >  extends State < $ >
	{
		constructor ( com : Life | ud , iv : $ )
		{
			super ( com ) ;
			make_fields ( this , iv ) ;

		//	log ( `[Branch] ctor ${ Object.keys ( iv ) }` ) ;
		}

		public get $ () : $  {  return get_fields ( this ) ;  }
		public set $ ( nv : $ )  {  set_fields ( this , nv ) ;  }

		tag = "Branch.Entity" ;
	}

	export function create < $ extends object , T > ( com : Life | ud , iv : $ ) : Branch < $ , T >
	{
		return new Entity ( com , iv ) as Branch < $ , T > ;
	}

	const make_fields = < $ extends object > ( ent : Entity < $ > , iv : $ ) : void =>
	{
		for ( const [ name , value ] of Object.entries ( iv ) )
		{
			( ent as any ) [ name ] = ease ( value , ent ) ;
		}
	}

	const get_fields = < $ extends object > ( ent : Entity < $ > ) : $ =>
	{
		const rt : any = {} ;
		for ( const [ name , st ] of Object.entries ( ent ) )
		{
			if ( st instanceof State )  rt [ name ] = st.$ ;
		}
		return rt ;
	}

	const set_fields = < T extends object > ( ent : Entity < T > , nv : T ) : void =>
	{
		for ( const [ name , st ] of Object.entries ( ent ) )
		{
			if ( st instanceof State )  ( st as State < any > ).$ = nv [ name as keyof T ]  ;
		}
	}
}




