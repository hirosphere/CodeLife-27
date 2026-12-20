import { ud , log } from "../prime.js" ;
import { Renn } from "../model/index.js" ;
import * as dd from "./dd.js" ;
import { Node , Text , Element } from "./node.js" ;

type ua < t > = t | undefined ;
type ce = globalThis.Element | DocumentFragment ;


export const create_part_slot =
(
	decls : dd.parts ,
	com : Element

) : ua < PartSlot > =>
{
	return decls && new Parser ( decls , com ).next_slot ( ud ) ;
}

class Parser
{
	private pos = 0 ;

	constructor
	(
		private decls : dd.parts ,
		public readonly com : Element
	)
	{}

	public next_slot ( prev : ua < PartSlot > ) : ua < PartSlot >
	{
		const decls : dd.node [] = [] ;

		while ( this.pos < this.decls.length )
		{
			const decl = this.decls [ this.pos ++ ] ;

			if ( decl instanceof dd.PartSlot )
			{
				if ( decls.length )
				{
					prev = new StaticSlot ( decls , this , prev ) ;
				}

				let ps ; 

				if ( decl instanceof dd.EachSlot )  ps = new RennSlot ( decl , this , prev ) ;
				else if ( decl instanceof dd.KeySlot )  ps = new KeySlot ( decl , this , prev ) ;

				return prev ?? ps ;
			}

			decl !== undefined && decls.push ( decl ) ;
		}

		if ( decls.length )  return new StaticSlot ( decls , this , prev ) ;
		
		return ;
	}
}


export abstract class PartSlot
{
	constructor ( protected prev : PartSlot | ud )
	{
		if ( prev )  prev.next = this ;
	}

	public abstract build ( ce : ce ) : void ;
	public abstract dispose ( isroot : boolean ) : undefined ;

	protected make_node ( decl : dd.node ) : Node
	{
		if ( decl instanceof Node )  return decl ;
		return new Text ( decl ) ;
	}

	public next ? : PartSlot ;
	public abstract get first_node () : globalThis.Node | ud ;
}

class StaticSlot  extends PartSlot
{
	constructor
	(
		private decls : ua < dd.node [] > ,
		rdr : Parser ,
		prev : ua < PartSlot > ,
	)
	{
		super ( prev ) ;

		if ( ! decls )  return ;
		if ( ! this.contents )  return ;

		for ( const decl of decls )
		{
			this.contents.push ( this.make_node ( decl ) ) ;
		}
	}

	public override build ( ce : ce ) : void
	{
		if ( ! this.contents )  return ;

		for ( const node of this.contents )
		{
			node.build ( ce ) ;
		}

		this.next?.build ( ce );

		this.decls = undefined ;
	}

	public override dispose ( isroot : boolean ) : undefined
	{
		if ( this.contents === undefined )  return ;

		for ( const node of this.contents )
		{
			node.dispose ( isroot ) ;
		}

		this.contents = undefined ;

		this.next?.dispose ( isroot ) ;

		// log ( `[dispose] Static Slot` ) ;
	}

	public override get first_node () : globalThis.Node | ud
	{
		return this.contents ?.[ 0 ] ?.node ;
	}

	private contents : Node [] | undefined = [] ;
}


class RennSlot  extends PartSlot
{
	constructor
	(
		private decl : dd.EachSlot < any > | ud ,
		rdr : Parser ,
		prev : ua < PartSlot > ,
	)
	{
		super ( prev ) ;

		log ( `[RennSlot] ctor` ) ;

		this.#_com = rdr.com ;

		const acts : Renn.Acts =
		{
			term : () => {} ,
			create : r => this.create ( r ) ,
			delete : r => this.delete ( r ) ,
		} ;

		decl ?.renn.ref ( acts ) ;

		rdr.next_slot ( this ) ;
	}

	public override build ( ce : ce ) : void
	{
		log ( `[RennSlot] build()` ) ;
		
		for ( const node of this.#_nodes )  node.build ( ce ) ;

		this.next ?.build ( ce );
	}

	private create ( { start , next } : Renn.range ) : void
	{
		if ( ! this.decl )  return ;

		const ce = this.#_com?.el ;
		const rel =
		(
			this.#_nodes [ start ] ?.node ??
			this.next ?.first_node
		) ;

		// log ( `[RennSlot] create() ${ start } < ${ next }` ) ;

		for ( let pos = start ; pos < next ; pos ++ )
		{
			const o = this.decl.renn.at ( pos ) ;
			const node = o && this.decl.create ( o.target , o );
			node && this.#_nodes.splice ( pos , 0 , node ) ;
			
			ce && node?.build ( ce , rel ) ;
		}
	}

	private delete ( { start , next } : Renn.range ) : void
	{
		log ( `[RennSlot] delete ${ start } < ${ next }` ) ;

		for ( let pos = next -1 ; pos >= start ; pos -- )
		{
			this.#_nodes [ pos ] ?.dispose () ;
		}

		this.#_nodes.splice ( start , next - start ) ;
	}

	public override dispose ( isroot : boolean ) : undefined
	{
		log ( `[dispose] RennSlot` ) ;

		this.#_com = ud ;
		this.#_nodes.length = 0 ;
		this.decl = ud ;

		this.next?.dispose ( isroot ) ;
	}

	public override get first_node () : globalThis.Node | ud
	{
		return this.#_nodes [ 0 ] ?.node  ??  this.next ?.first_node ;
	}

	#_nodes : Node [] = [] ;
	#_com : Element | ud ;
}


class KeySlot  extends PartSlot
{
	constructor
	(
		private decl : dd.KeySlot ,
		rdr : Parser ,
		prev : ua < PartSlot > ,
	)
	{
		super ( prev ) ;

		log ( `[ctor] KeySlot` ) ;

		rdr.next_slot ( this ) ;
	}

	public override build ( ce : ce ) : void
	{
		log ( `[build] KeySlot` ) ;
		this.next?.build ( ce );
	}

	public override dispose ( isroot : boolean ) : undefined
	{
		log ( `[dispose] KeySlot` ) ;
		this.next?.dispose ( isroot ) ;
	}

	public override get first_node () : globalThis.Node | ud
	{
		return ud ;
	}
}
