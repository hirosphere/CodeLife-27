import { ud , log } from "../prime.js" ;

export const _COM_ = Symbol () ;
export const _PARTS_ = Symbol () ;
export const _REFS_ = Symbol () ;
export const _TERM_ = Symbol () ;

export class Life
{
	constructor ( com : Life | ud )
	{
		this [ _COM_ ] = com ;
		com && parts ( com ).add ( this ) ;
	}

	public ref ( acts : Life.Acts , refr ? : Refr ) : Life.Ref
	{
		const ref = new Life.Ref ( this, acts , refr ) ;
		this [ _REFS_ ]?.add ( ref ) ;
		return ref ;
	}

	public [ _TERM_ ] ( isroot : boolean ) : void
	{
	
		this [ _PARTS_ ] ?.forEach ( part => part [ _TERM_ ] ( false ) ) ;
		this [ _REFS_ ] ?.forEach ( ref => ref [ _TERM_ ] () ) ;
		if ( isroot ) this [ _COM_ ] ?.[ _PARTS_ ] ?.delete ( this ) ;

		this [ _REFS_ ] = ud ;
		this [ _PARTS_ ] = ud ;
		this [ _COM_ ] = ud ;
	}

	public [ _COM_ ] : Life | ud ;
	public [ _PARTS_ ] : Set < Life > | ud ;
	public [ _REFS_ ] : Set < Life.Ref > | ud = new Set  ;

	/* */

	public static term ( lf : Life ) : ud
	{
		lf [ _TERM_ ] ( true ) ;
	}
}

const parts = ( lf : Life ) : Set < Life > => ( lf [ _PARTS_ ] ??= new Set ) ;

export namespace Life
{
	export interface Acts
	{
		term ? () : void ;
	}

	export class Ref
	{
		constructor
		(
			protected src : Life | ud ,
			public acts : Acts ,
			protected refr ? : Refr
		)
		{
			refr?.add ( this ) ;
		}

		public un () : void
		{
			this.src ?.[ _REFS_ ] ?.delete ( this ) ;
			this.src = ud ;
		}

		public [ _TERM_ ] () : void
		{
			this.acts.term?.() ;
			this.src = ud ;
			this.refr ?.remove ( this ) ;
		}
	}
}

export class Refr
{
	public add ( ref : Life.Ref ) : void
	{
		this.#_refs?.add ( ref ) ;
	}

	public remove ( ref : Life.Ref ) : void
	{
		this.#_refs?.delete ( ref ) ;
	}

	public dispose () : ud
	{
		this.#_refs ?.forEach ( ref => ref.un () ) ;
		this.#_refs = ud ;
	}

	#_refs : Set < Life.Ref > | ud = new Set ;
}
