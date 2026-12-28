import { AppContext } from '../../../../src/app-context';
import { Avatar } from '../../../../src/components/content/avatar';
import { buildDeletedMember, buildMember } from '../../../utils/fixtures';
import { fireEvent, render, screen } from '@testing-library/react';

const contextualRender = (ui, { appContext, ...renderOptions }) => {
  const contextWithDefaults = {
    commentsEnabled: 'all',
    comments: [],
    openCommentForms: [],
    member: null,
    t: (str) => str,
    ...appContext,
  };

  return render(
    <AppContext.Provider value={contextWithDefaults}>{ui}</AppContext.Provider>,
    renderOptions,
  );
};

describe('<AvatarComponent>', function () {
  it("renders provided member's avatar if provided", function () {
    const member = buildMember({
      name: 'John Doe',
    });
    const appContext = {};

    contextualRender(<Avatar member={member} />, { appContext });

    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('renders blank avatar if member is null', function () {
    const appContext = {};

    contextualRender(<Avatar member={null} />, { appContext });

    expect(screen.getByTestId('blank-avatar')).toBeInTheDocument();
  });

  it('renders blank avator if member is deleted', function () {
    const member = buildDeletedMember();
    const appContext = {};

    contextualRender(<Avatar member={member} />, { appContext });
  });

  it('reveals the initials when the image fails, then tries a new address', function () {
    const member = buildMember({ name: 'John Doe', avatar_image: 'https://example.com/a.png' });
    const withMember = (avatarImage) => (
      <AppContext.Provider value={{ t: (str) => str }}>
        <Avatar member={{ ...member, avatar_image: avatarImage }} />
      </AppContext.Provider>
    );

    const { rerender } = render(withMember('https://example.com/a.png'));
    fireEvent.error(screen.getByTestId('avatar-image'));

    expect(screen.queryByTestId('avatar-image')).not.toBeInTheDocument();
    expect(screen.getByText('JD')).toBeInTheDocument();

    rerender(withMember('https://example.com/a.png'));
    expect(screen.queryByTestId('avatar-image')).not.toBeInTheDocument();

    rerender(withMember('https://example.com/b.png'));
    expect(screen.getByTestId('avatar-image')).toHaveAttribute('src', 'https://example.com/b.png');
  });
});
