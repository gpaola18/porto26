import { Children, isValidElement } from "react";

/** The text inside some MDX children, flattened. */
export function textOf(node: React.ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      typeof child === "string" || typeof child === "number"
        ? String(child)
        : isValidElement<{ children?: React.ReactNode }>(child)
          ? textOf(child.props.children)
          : ""
    )
    .join("")
    .trim();
}

/** The props of every child that is an instance of `component`. MDX runs with
 *  JavaScript expressions off, so list-like blocks take their items as child
 *  elements with plain string props, and a server component reads them here. */
export function childProps<P>(
  children: React.ReactNode,
  component: React.ComponentType<P>
): P[] {
  return Children.toArray(children)
    .filter((c): c is React.ReactElement<P> => isValidElement(c) && c.type === component)
    .map((c) => c.props);
}
