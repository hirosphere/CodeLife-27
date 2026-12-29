import { ud } from "../prime.js" ;
import * as dd from "./dd.js" ;
import { create_part_slot , PartSlot } from "./part_slot.js" ;
import { Life , State , PolyRefr } from "../model/index.js" ;

type ua < t > = ( t | undefined ) ;
type ce = globalThis.Element | DocumentFragment ;



const log = console.log ;

export abstract class Node
{
	public build ( ce : ce , rel : globalThis.Node | null = null ) : void {}

	protected bind_value < T >
	(
		src : T ,
		update : ( new_v : T ) => void

	) : void
	{
		if ( src instanceof State )
		{
			let change = () => update ( src.$ ) ;
			src.ref ( { change } , this.refr ??= new PolyRefr )
		}

		else update ( src ) ;
	}

	public dispose ( isroot : boolean = true ) : void
	{
		if ( this.node_ && isroot )  this.node_.remove () ;
		this.node_ = undefined ;
		this.refr = this.refr ?.dispose () ;
	}

	public get node () : globalThis.Node | ud {  return this.node_ ;  }

	protected node_ : ua < globalThis.Text | globalThis.Element > ;
	protected refr : PolyRefr | ud ;
}


export class Text  extends Node
{

	constructor ( private decl : ua < dd.text > )
	{
		super () ;
	}

	public override build ( ce : ce , rel : globalThis.Node | null ) : void
	{
		this.node_ = document.createTextNode ( "" ) ;

		this.bind_value
		(
			this.decl ,
			new_v => this.node_ && ( this.node_.textContent = String ( new_v ) )
		) ;

		ce.insertBefore ( this.node_ , rel ) ;
		this.decl = undefined ;
	}
}



export class Element < el extends dd.target = any >  extends Node
{
	constructor ( private decl : ua < dd.element < el > > )
	{
		super () ;
		if ( ! decl )  return ;
		if ( decl.parts ) this.parts = create_part_slot ( decl.parts , this ) ;
	}

	public override build
	(
		ce : ce ,
		rel : globalThis.Node | null = null
	
	) : void
	{
		let decl = this.decl ;  if ( ! decl )  return ;

		const el = this.#_el = this.node_ = document.createElement ( decl.type ) ;

		let spec = decl.spec ;

		if ( spec )
		{
			spec.life?.ref
			(
				{ term : () => {  this.dispose () ; } } ,
				this.refr ??= new PolyRefr
			) ;

			this.build_class ( el , spec.class ) ;
			this.build_style ( el , spec.style ) ;
			this.build_props ( el , spec.props ) ;
			this.build_attrs ( el , spec.attrs , decl.ns ) ;
			this.build_act ( el , true , spec.passive ) ;
			this.build_act ( el , false , spec.active ) ;
		}

		if ( this.parts )
		{
			const fr = document.createDocumentFragment () ;
			this.parts.build ( fr ) ;
			el.appendChild ( fr ) ;
		}

		ce.insertBefore ( el , rel ?? null ) ;

		spec = undefined ;
		this.decl = decl = undefined ;
	}

	private build_class ( el : dd.target , decl : dd.class_spec | ud ) : void
	{
		if ( ! decl )  return ;

		this.clist = new ClassList ( el , decl ) ;
	}

	private build_style ( el : dd.target , decl : dd.style | ud ) : void
	{
		if ( ! decl )  return ;

		for ( const [ prop , val ] of Object.entries ( decl ) )
		{
			this.bind_value ( val , val => ( el.style as any ) [ prop ] = val ) ;
		}
	}

	private build_props ( el : dd.target , decl : dd.props < el > | ud ) : void
	{
		if ( ! decl )  return ;

		for ( const [ name , val ] of Object.entries ( decl ) )
		{
			this.bind_value ( val , val => ( el as any ) [ name ] = val ) ;
		}
	}

	private build_attrs ( el : dd.target , decl : dd.attrs < el > | ud , ns : string ) : void
	{
		if ( ! decl )  return ;

		for ( const [ name , val ] of Object.entries ( decl ) )
		{
			this.bind_value ( val , val => set_attr ( el , name , val , ns ) ) ;
		}
	}

	private build_act ( el : dd.target , passive : boolean , decl ? : dd.actions ) : void
	{
		if ( ! decl )  return ;

		for ( const [ name , action ] of Object.entries ( decl ) )
		{
			el.addEventListener ( name , action as EventListener , { passive } ) ;
		}
	}

	public override dispose ( isroot : boolean = true ) : void
	{
		// log ( `[Element] dispose ${ this.#_el } ${ isroot }` ) ;

		super.dispose () ;

		this.clist = this.clist ?. dispose () ;
		this.parts = this.parts ?. dispose ( false ) ;
	}

	public get el () : dd.target | ud { return  this.#_el ; }

	private parts : ua < PartSlot > ;
	private clist : ua < ClassList > ;
	#_el : dd.target | ud ;
}

const set_attr = ( el : dd.target , name : string , val : any , ns : string ) =>
{
	ns ?
		val !== ud ? el.setAttributeNS ( ns , name , val ) : el.removeAttributeNS ( ns , name ) :
		val !== ud ? el.setAttribute ( name , val ) : el.removeAttribute ( name ) ;
}


class ClassList
{
	constructor ( protected el : ua < dd.target > , decl : dd.class_spec )
	{
		this.liststr = decl ;
	}

	set liststr ( liststr : string )
	{
		if ( ! this.el )  return ;

		const prev = this.prev ;
		const now = ClassList.to_set ( liststr ) ;

		prev &&  this.el.classList.remove (...prev.difference ( now ) ) ;
		this.el.classList.add (...now ) ;

		this.prev = now ;
	}

	private prev : ua < Set < string > > ;

	static to_set ( liststr : string ) : Set < string >
	{
		if ( liststr == "" )  return new Set ;
		const set = new Set ( liststr.split ( /\s+/g ) ) ;
		return set ;
	}

	public dispose () : undefined
	{
		this.el = undefined ;
		this.prev = undefined ;
	}
}
