import { ud , log } from "../prime.js" ;
import { Life , _REFS_ , Refr } from "./life.js" ;

export abstract class StateR < T > extends Life
{
	public abstract get $ () : T ;

	public override ref ( acts : State.Acts < T > , refr ? : Refr ) : State.Ref < T >
	{
		const ref = new State.Ref ( this, acts , refr ) ;
		this [ _REFS_ ].add ( ref ) ;
		ref.acts.change ?.( this.$ ) ;
		return ref ;
	}

	public override [ _REFS_ ] = new Set < State.Ref < T > > ;
}

export abstract class State < T >  extends StateR < T >
{
	public abstract get $ () : T ;
	public abstract set $ ( new_v : T ) ;
	public mod ( fn : ( v : T ) => T ) : void { this.$ = fn ( this.$ ) ; }
}

export namespace State
{
	export interface Acts < T >  extends Life.Acts
	{
		change ? ( new_v : T ) : void ;
	}

	export class Ref < T >  extends Life.Ref
	{
		constructor
		(
			protected src : Life | ud ,
			public acts : Acts < T > ,
			protected refr ? : Refr
		)
		{ super ( src , acts , refr ) }
	}
}

export namespace State
{
	export type str = State < string > ;
	export type num = State < number > ;
	export type bool = State < boolean > ;

	export const ent = < T > ( iv : T , com ? : Life ) : State < T > => new Entity ( com , iv ) ;

	export class Entity < T >  extends State < T >
	{
		constructor ( com : Life | ud , iv : T )
		{
			super ( com ) ;
			this.#_value = iv ;
		}

		public override get $ () : T
		{
			return this.#_value ;
		}

		public override set $ ( new_v : T )
		{
			if ( new_v === this.#_value )  return ;

			this.#_value = new_v ;

			this [ _REFS_ ] .forEach
			(
				ref => ref.acts.change ?.( new_v )
			) ;
		}

		#_value : T ;
	}
}

export namespace State
{
	export interface r < T >  extends StateR < T > {}
}

export namespace State.r
{
	export type str = r < string > ;
	export type num = r < number > ;
	export type bool = r < boolean > ;
}

export import st = State ;

