import { Life , State , ef , each , key , dom , ud } from "../meh/index.js" ;

const log = console.log ;

namespace dm
{}


namespace vm
{
	export class Node  extends Life
	{
		constructor
		(
			public title : string ,
			depth_limit : number ,
			part_count : number ,
			phase : number ,
			com : Life | ud ,
			path : number [] = [] ,
			lser_path : number [] = [] ,
		)
		{
			super ( com ) ;

			const depth = path.length ;

			const lig = 0.90 + ( phase * 0.1 ) ;
			const hue = 60 + ( depth - 1 ) * 30 ;

			this.bc = `hsl( ${ hue } , 60% , ${ lig * 100 }% )` ;

			if ( path.length >= depth_limit )  return ;

			for ( let i = 0 ; i < part_count ; i ++ )
			{
				const p_phase = i / part_count ;

				const lser = lser_path [ depth ] ?? 0 ;
				lser_path [ depth ] = lser + 1 ;

				const p_path = [ ... path , i ] ;
				const p_depth = p_path.length ;

				const part = new Node
				(
					`${ p_path.join ( "" ) }` ,
					depth_limit ,
					part_count ,
					p_phase ,
					this ,
					p_path ,
					lser_path ,
				) ;

				this.parts.push ( part ) ;
			}
		}

		public parts : Node [] = [] ;
		public bc : string = "" ;
		public counter = new State.Entity ( this , 0 ) ;
	}
}


namespace vc
{
	export const App = () : dom.Element =>
	{
		const node_vm = new vm.Node ( "Root" , 5 , 3 , 0 , ud ) ;

		const nodes_el = Nodes ( node_vm.parts ) ;

		return ef.article
		(
			{ life : node_vm } ,
			ef.h2 ( "Col Tree" ) ,
			ef.div
			(
				{ class : "GR" } ,
				ef.button ( { passive : { click : () => nodes_el.dispose () } } , "Node.dispose ()" ) ,
				ef.button ( { passive : { click : () => Life.term ( node_vm ) } } , "Life.term ()" ) ,
			) ,
			ef.div ( nodes_el ) ,
		) ;
	}

	const Node = ( vm : vm.Node ) : dom.Element =>ef.div
	(
		{ class : "CT_NODE" } ,
		ef.div
		(
			{
				class : "CT_TITLE" ,
				style : { background : vm.bc } ,
				passive : { mousemove : () => vm.counter.mod ( v => v + 1 ) }
			} ,
			vm.title ,
			" / " ,
			vm.counter
		) ,
		Nodes ( vm.parts ) ,
	) ;

	const Nodes = ( vm : vm.Node [] ) : dom.Element => ef.div
	(
		{ class : "CT_PARTS" } ,
		... vm.map
		(
			( vm ) => Node ( vm )
		) ,
	) ;
}

export const main = () : dom.Element =>
{
	return vc.App () ;
}
