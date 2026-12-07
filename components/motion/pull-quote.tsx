interface PullQuoteProps {
  children: React.ReactNode;
}

/**
 * The highlighter sweep takes 0.8s and is the whole point of the component,
 * so it waits until 60% of the quote is on screen (data-reveal-amount)
 * rather than the sitewide 64px margin. Otherwise it had already finished
 * drawing by the time a normal scroll brought the quote into view.
 * data-reveal-trigger stages the highlight without fading the quote
 * itself. Runtime: public/reveal.js.
 */
export function PullQuote({ children }: PullQuoteProps) {
  return (
    <blockquote
      className="pullquote"
      data-reveal-trigger=""
      data-reveal-amount="0.6"
      suppressHydrationWarning
    >
      {children}
    </blockquote>
  );
}
