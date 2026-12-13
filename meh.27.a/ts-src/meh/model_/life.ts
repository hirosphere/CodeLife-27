const log1 = console.log ;

export type ud = undefined ;
export const ud = undefined ;

const _refs_ = Symbol () ;
const _term = Symbol () ;
const _acts = Symbol () ;

export abstract class Life < A extends Life.Acts = any >
{
	/* 内部構成 */

	public [ _refs_ ] : Set < Ref < A > > | ud = new Set ;

	public [ _term ] () : void
	{
		log1 ( `[_term] ${ this[_refs_] && ( [ ... this[_refs_].values () ].length ) }` )

		this [ _refs_ ] ?. forEach ( ref => ref [ _acts ] .term ?.() ) ;
		this [ _refs_ ] = ud ;
	}

	/* 公開メソッド */

	public static ref ( life : Life , acts : Life.Acts , refr : Refferer ) : Ref
	{
		let ref = new Ref ( life , acts , refr ) ;
		life [ _refs_ ] ?.add ( ref ) ;
		return ref ;
	}

	public static term ( life : Life ) : void
	{
		life [ _term ] () ;
	}
}

export namespace Life
{
	/*  */

	export interface Acts
	{
		term ? () : void ;
	}
}


export class Ref < A extends Life.Acts = any >
{
	constructor
	(
		private target : Life | ud ,
		private acts : A ,
		private refr : Set < Ref < any > > | ud
	)
	{
		refr ?.add ( this ) ;
	}

	public get [ _acts ] () : A {  return this.acts ;  }

	public unref ()
	{
		log1 ( `undef ${ refid ++ }` ) ;

		this.target ?.[ _refs_ ] ?.delete ( this ) ;
	}

	public [ _term ] ()
	{
		this.refr ?.delete ( this ) ;
		this.refr = ud ;
	}
}

let refid = 1 ;

export class Refferer  extends Set < Ref < any > >
{
	public dispose () : undefined
	{
		this.forEach ( ref => ref.unref () ) ;
	}
}

/*  State  */

const _get = Symbol () ;
const _set = Symbol () ;

export abstract class State < T >  extends Life < State.Acts >
{
	/* 内部構成 */

	public abstract [ _get ] () : T ;
	public abstract [ _set ] ( new_v : T , actor ? : object ) : void ;

	/* 公開メソッド */

	public static ref ( state : State < any > , acts : State.Acts , refr : Refferer ) : Ref
	{
		let ref = new Ref ( state , acts , refr ) ;
		state [ _refs_ ] ?.add ( ref ) ;
		acts.change ?.() ;
		return ref ;
	}

	public static get < T > ( state : State < any > ) : T
	{
		return state [ _get ] () ;
	}

	public static set < T > ( state : State < T > , new_v : T , actor ? : object ) : T
	{
		state [ _set ] ( new_v , actor ) ;
		return new_v ;
	}

	public static mod < T > ( state : State < T > , fn : ( val : T ) => T ) : T
	{
		return State.set ( state , fn ( State.get ( state ) ) ) ;
	}
}

const change = ( state : State < any > ) : void => state [ _refs_ ] ?.forEach
(
	ref => ref [ _acts ].change ?.()
) ;

export namespace State
{
	export interface Acts  extends Life.Acts
	{
		change ? : () => void ;
	}


	/* Entity */

	const _entity = Symbol () ;

	export class Entity < T >  extends State < T >
	{
		constructor ( new_v : T )
		{
			super () ;
			this[ _entity ] = new_v ;
		}

		public override [ _get ] () : T
		{
			return this [ _entity ] ;
		}

		public override [ _set ] ( new_v : T )
		{
			if ( new_v === this [ _entity ] )  return ;
			this [ _entity ] = new_v ;
			change ( this ) ;
		} 

		protected [ _entity ] : T ;
	}

	export abstract class Agg < T >  extends State < T >
	{}
}




