import React, { useState } from 'react';

/**
 * Interactive text span where vivid vermilion ink tracks the pointer across
 * the letters and paints a smooth baseline underline directly under the text.
 */
export function RedInkText({
  children,
  className = '',
  radius = '2.4em',
  underline = true,
  as: Tag = 'span',
  ...props
}) {
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setCoords({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  const handleEnter = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setCoords({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  const handleLeave = () => {
    setCoords((prev) => ({ ...prev, active: false }));
  };

  const style = {
    '--spot-x': `${coords.x}px`,
    '--spot-y': `${coords.y}px`,
    '--spot-r': radius,
  };

  return (
    <Tag
      className={`red-ink-text${coords.active ? ' is-hovered' : ''}${underline ? ' has-underline' : ''} ${className}`.trim()}
      style={style}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...props}
    >
      {children}
    </Tag>
  );
}
