import * as dd from "./dd.js" ;
import { Node , Text , Element } from "./node.js" ;

//const log = console.log ;
const log = ( ... args : any [] ) : void => {} ;

const ud = undefined ;
type ua < t > = t | undefined ;
type ce = globalThis.Element | DocumentFragment ;


export const create_part_slot =
(
	decls ? : dd.parts

) : ua < PartSlot > =>
{
	return decls && new Parser ( decls ).next_slot ( ud ) ;
}

class Parser
{
	private pos = 0 ;

	constructor ( private decls : dd.parts )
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
	constructor ( protected prev : PartSlot | undefined )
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

		log ( `[ctor] StaticSlot` ) ;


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

		log ( `[dispose] Static Slot` ) ;
	}

	private contents : Node [] | undefined = [] ;
}


class RennSlot  extends PartSlot
{
	constructor
	(
		private decl : dd.EachSlot < any > ,
		rdr : Parser ,
		prev : ua < PartSlot > ,
	)
	{
		super ( prev ) ;

		log ( `[ctor] RennSlot` ) ;

		rdr.next_slot ( this ) ;
	}

	public override build ( ce : ce ) : void
	{
		log ( `[build] RennSlot` ) ;

		this.decl.renn.each
		(
			e => this.decl.create ( e )
		) ;

		this.next?.build ( ce );
	}

	private create ( start : number , next : number ) : void
	{
		;
	}

	public override dispose ( isroot : boolean ) : undefined
	{
		log ( `[dispose] RennSlot` ) ;

		this.next?.dispose ( isroot ) ;
	}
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
}
